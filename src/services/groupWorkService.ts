import {
  collection,
  doc,
  getDocs,
  getDocsFromServer,
  onSnapshot,
  setDoc
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  GroupDeliverable,
  GroupDeliverableStatus,
  GroupDeliverableType,
  SharedGroupWorkspace,
  StudentGroup,
  TaskPriority
} from '../types';
import { Division } from '../config/appConfig';

const GROUP_WORKSPACES_STORAGE_KEY = 'academix_shared_group_workspaces_v1';

function getFutureDateIso(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function normalizeGroupId(division: Division, groupName: string, existingId?: string): string {
  if (existingId && /^[a-zA-Z0-9_-]+$/.test(existingId)) {
    return existingId.slice(0, 64);
  }
  const cleanGrp = groupName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-');
  return `grp-${division.toLowerCase()}-${cleanGrp}`.replace(/-+/g, '-').slice(0, 64);
}

export function createSeedWorkspaceForGroup(group: StudentGroup): SharedGroupWorkspace {
  const groupId = normalizeGroupId(group.division, group.groupName, group.id);
  const members = group.members && group.members.length > 0 ? group.members : ['Team Leader'];
  const m = (idx: number) => members[idx % members.length];

  const projectTitle =
    group.assignedProject ||
    `Trimester Case Study & Strategic Analysis (${group.groupName})`;

  const nowIso = new Date().toISOString();
  const masterDeadlineDate = getFutureDateIso(6);

  const deliverables: GroupDeliverable[] = [
    {
      id: `${groupId}-del-1`,
      groupId,
      division: group.division,
      groupName: group.groupName,
      title: 'Industry Landscape & Secondary Case Research',
      subject: 'Marketing Management I',
      deliverableType: 'Research / Survey',
      description: 'Compile market sizing, competitor positioning matrix, and secondary industry benchmarks.',
      ownerName: m(0),
      reviewerName: m(1),
      dueDate: getFutureDateIso(1),
      dueTime: '21:00',
      priority: 'High',
      status: 'Completed',
      progressPercent: 100,
      createdAt: nowIso,
      updatedAt: nowIso,
      updatedBy: m(0)
    },
    {
      id: `${groupId}-del-2`,
      groupId,
      division: group.division,
      groupName: group.groupName,
      title: 'Primary Consumer Survey & Quantitative Data Model',
      subject: 'Business Statistics & Analytics',
      deliverableType: 'Spreadsheet / Model',
      description: 'Clean survey responses (N=60), run regression/tabulation in Excel, and summarize key charts.',
      ownerName: m(1),
      reviewerName: m(2),
      dueDate: getFutureDateIso(2),
      dueTime: '23:59',
      priority: 'Urgent',
      status: 'In Progress',
      progressPercent: 65,
      createdAt: nowIso,
      updatedAt: nowIso,
      updatedBy: m(1)
    },
    {
      id: `${groupId}-del-3`,
      groupId,
      division: group.division,
      groupName: group.groupName,
      title: 'Financial Projections & Unit Economics Breakdown',
      subject: 'Financial Accounting & Analysis',
      deliverableType: 'Spreadsheet / Model',
      description: 'Build 3-year projected P&L, margin sensitivity table, and working capital assumptions.',
      ownerName: m(2),
      reviewerName: m(0),
      dueDate: getFutureDateIso(3),
      dueTime: '22:00',
      priority: 'High',
      status: 'Under Review',
      progressPercent: 85,
      createdAt: nowIso,
      updatedAt: nowIso,
      updatedBy: m(2)
    },
    {
      id: `${groupId}-del-4`,
      groupId,
      division: group.division,
      groupName: group.groupName,
      title: 'Written Case Analysis & Strategic Recommendations Doc',
      subject: 'Organizational Behavior',
      deliverableType: 'Report / Doc',
      description: 'Draft 2,500-word executive report with action plan, risks, and implementation roadmap.',
      ownerName: m(3),
      reviewerName: m(4),
      dueDate: getFutureDateIso(4),
      dueTime: '23:59',
      priority: 'Medium',
      status: 'In Progress',
      progressPercent: 45,
      createdAt: nowIso,
      updatedAt: nowIso,
      updatedBy: m(3)
    },
    {
      id: `${groupId}-del-5`,
      groupId,
      division: group.division,
      groupName: group.groupName,
      title: 'Final 12-Slide Executive Pitch Deck & Submission',
      subject: 'Corporate Communication',
      deliverableType: 'Presentation Deck',
      description: 'Consolidate all sections into master slide deck, run Turnitin check, and upload to Portal.',
      ownerName: m(4),
      reviewerName: 'All Members',
      dueDate: masterDeadlineDate,
      dueTime: '18:00',
      priority: 'Urgent',
      status: 'Not Started',
      progressPercent: 10,
      createdAt: nowIso,
      updatedAt: nowIso,
      updatedBy: m(4)
    }
  ];

  return {
    groupId,
    division: group.division,
    groupName: group.groupName,
    projectTitle,
    projectSubject: 'Trimester Integrated Case Project',
    masterDeadlineDate,
    masterDeadlineTime: '23:59',
    sharedDriveLink: '',
    deliverables,
    updatedAt: nowIso,
    updatedBy: group.leader || m(0)
  };
}

class GroupWorkService {
  private workspaces: Record<string, SharedGroupWorkspace> = {};
  private listeners: Set<() => void> = new Set();
  private isListening: boolean = false;

  constructor() {
    this.workspaces = this.loadFromStorage();
    this.initFirestoreListener();
  }

  private loadFromStorage(): Record<string, SharedGroupWorkspace> {
    try {
      const raw = localStorage.getItem(GROUP_WORKSPACES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          return parsed;
        }
      }
    } catch {}
    return {};
  }

  private saveToStorage(): void {
    try {
      localStorage.setItem(GROUP_WORKSPACES_STORAGE_KEY, JSON.stringify(this.workspaces));
    } catch {}
    this.notify();
  }

  private notify(): void {
    this.listeners.forEach((cb) => {
      try {
        cb();
      } catch {}
    });
  }

  public subscribe(cb: () => void): () => void {
    this.listeners.add(cb);
    return () => {
      this.listeners.delete(cb);
    };
  }

  private initFirestoreListener(): void {
    if (this.isListening) return;
    this.isListening = true;

    const path = 'group_workspaces';
    try {
      onSnapshot(
        collection(db, path),
        (snapshot) => {
          let changed = false;
          snapshot.forEach((docSnap) => {
            const data = docSnap.data() as SharedGroupWorkspace;
            if (data && data.groupId) {
              const existing = this.workspaces[data.groupId];
              if (!existing || (data.updatedAt && data.updatedAt >= (existing.updatedAt || ''))) {
                this.workspaces[data.groupId] = data;
                changed = true;
              }
            }
          });
          if (changed) {
            this.saveToStorage();
          }
        },
        (error) => {
          this.isListening = false;
          try {
            handleFirestoreError(error, OperationType.GET, path);
          } catch {}
        }
      );
    } catch (err) {
      console.warn('Failed to attach group_workspaces listener:', err);
    }
  }

  public async forceSyncGroupWorkspaces(): Promise<void> {
    try {
      let snap;
      try {
        snap = await getDocsFromServer(collection(db, 'group_workspaces'));
      } catch {
        snap = await getDocs(collection(db, 'group_workspaces'));
      }
      if (!snap || snap.empty) return;
      let changed = false;
      snap.forEach((docSnap) => {
        const data = docSnap.data() as SharedGroupWorkspace;
        if (data && data.groupId) {
          this.workspaces[data.groupId] = data;
          changed = true;
        }
      });
      if (changed) {
        this.saveToStorage();
      }
    } catch {}
  }

  public getWorkspaceForGroup(group: StudentGroup): SharedGroupWorkspace {
    const groupId = normalizeGroupId(group.division, group.groupName, group.id);
    if (this.workspaces[groupId]) {
      return this.workspaces[groupId];
    }
    const seeded = createSeedWorkspaceForGroup(group);
    this.workspaces[groupId] = seeded;
    return seeded;
  }

  public async saveWorkspace(workspace: SharedGroupWorkspace, updatedBy?: string): Promise<void> {
    const cleanId = normalizeGroupId(workspace.division, workspace.groupName, workspace.groupId);
    const nowIso = new Date().toISOString();

    const sanitized: SharedGroupWorkspace = {
      groupId: cleanId,
      division: workspace.division,
      groupName: workspace.groupName.slice(0, 64),
      projectTitle: (workspace.projectTitle || 'Trimester Group Project').slice(0, 300),
      projectSubject: (workspace.projectSubject || 'General Management').slice(0, 160),
      masterDeadlineDate: (workspace.masterDeadlineDate || getFutureDateIso(7)).slice(0, 32),
      masterDeadlineTime: (workspace.masterDeadlineTime || '23:59').slice(0, 16),
      sharedDriveLink: (workspace.sharedDriveLink || '').slice(0, 1000),
      deliverables: (workspace.deliverables || []).slice(0, 500),
      updatedAt: nowIso,
      updatedBy: (updatedBy || workspace.updatedBy || 'Group Member').slice(0, 160)
    };

    this.workspaces[cleanId] = sanitized;
    this.saveToStorage();

    const path = `group_workspaces/${cleanId}`;
    try {
      await setDoc(doc(db, 'group_workspaces', cleanId), sanitized);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  }

  public async addDeliverable(
    group: StudentGroup,
    input: {
      title: string;
      subject: string;
      deliverableType: GroupDeliverableType;
      description: string;
      ownerName: string;
      reviewerName?: string;
      dueDate: string;
      dueTime?: string;
      priority: TaskPriority;
      deliverableLink?: string;
    },
    updatedBy?: string
  ): Promise<void> {
    const ws = this.getWorkspaceForGroup(group);
    const nowIso = new Date().toISOString();
    const newDel: GroupDeliverable = {
      id: `${ws.groupId}-del-${Date.now()}`,
      groupId: ws.groupId,
      division: group.division,
      groupName: group.groupName,
      title: input.title.trim().slice(0, 200),
      subject: input.subject.trim().slice(0, 120),
      deliverableType: input.deliverableType,
      description: input.description.trim().slice(0, 600),
      ownerName: input.ownerName.trim().slice(0, 120),
      reviewerName: input.reviewerName?.trim().slice(0, 120) || '',
      dueDate: input.dueDate,
      dueTime: input.dueTime || '23:59',
      priority: input.priority,
      status: 'Not Started',
      progressPercent: 0,
      deliverableLink: input.deliverableLink?.trim().slice(0, 500) || '',
      createdAt: nowIso,
      updatedAt: nowIso,
      updatedBy: updatedBy || input.ownerName
    };

    const nextWs: SharedGroupWorkspace = {
      ...ws,
      deliverables: [newDel, ...ws.deliverables]
    };
    await this.saveWorkspace(nextWs, updatedBy);
  }

  public async updateDeliverableStatus(
    group: StudentGroup,
    deliverableId: string,
    status: GroupDeliverableStatus,
    updatedBy?: string
  ): Promise<void> {
    const ws = this.getWorkspaceForGroup(group);
    const nowIso = new Date().toISOString();
    const statusProgressMap: Record<GroupDeliverableStatus, number> = {
      'Not Started': 0,
      'In Progress': 50,
      'Under Review': 85,
      Completed: 100
    };

    const nextDeliverables = ws.deliverables.map((d) =>
      d.id === deliverableId
        ? {
            ...d,
            status,
            progressPercent: statusProgressMap[status],
            updatedAt: nowIso,
            updatedBy: updatedBy || d.ownerName
          }
        : d
    );

    await this.saveWorkspace({ ...ws, deliverables: nextDeliverables }, updatedBy);
  }

  public async updateDeliverableOwner(
    group: StudentGroup,
    deliverableId: string,
    ownerName: string,
    updatedBy?: string
  ): Promise<void> {
    const ws = this.getWorkspaceForGroup(group);
    const nowIso = new Date().toISOString();
    const nextDeliverables = ws.deliverables.map((d) =>
      d.id === deliverableId
        ? {
            ...d,
            ownerName,
            updatedAt: nowIso,
            updatedBy: updatedBy || ownerName
          }
        : d
    );
    await this.saveWorkspace({ ...ws, deliverables: nextDeliverables }, updatedBy);
  }

  public async updateDeliverableDetails(
    group: StudentGroup,
    deliverableId: string,
    patch: Partial<Pick<GroupDeliverable, 'title' | 'dueDate' | 'dueTime' | 'deliverableLink' | 'progressPercent' | 'priority' | 'reviewerName' | 'description'>>,
    updatedBy?: string
  ): Promise<void> {
    const ws = this.getWorkspaceForGroup(group);
    const nowIso = new Date().toISOString();
    const nextDeliverables = ws.deliverables.map((d) => {
      if (d.id !== deliverableId) return d;
      const updated = { ...d, ...patch, updatedAt: nowIso, updatedBy: updatedBy || d.ownerName };
      if (typeof patch.progressPercent === 'number') {
        if (patch.progressPercent >= 100) updated.status = 'Completed';
        else if (patch.progressPercent >= 80) updated.status = 'Under Review';
        else if (patch.progressPercent > 0) updated.status = 'In Progress';
        else updated.status = 'Not Started';
      }
      return updated;
    });
    await this.saveWorkspace({ ...ws, deliverables: nextDeliverables }, updatedBy);
  }

  public async deleteDeliverable(
    group: StudentGroup,
    deliverableId: string,
    updatedBy?: string
  ): Promise<void> {
    const ws = this.getWorkspaceForGroup(group);
    const nextDeliverables = ws.deliverables.filter((d) => d.id !== deliverableId);
    await this.saveWorkspace({ ...ws, deliverables: nextDeliverables }, updatedBy);
  }
}

export const groupWorkService = new GroupWorkService();
