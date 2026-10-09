import { DailyMenu, ClassSession, StudentGroup, DeadlineItem, ClubActivity, CollegeHoliday, Examination, ImportantContact, PortalLink, PlacementCompany } from '../types';
import { APP_CONFIG } from '../config/appConfig';

export const INITIAL_MENUS: DailyMenu[] = [
  {
    id: 'menu-mon',
    date: '2026-10-05',
    dayName: 'Monday',
    breakfast: ['Aloo Paratha', 'Curd', 'Pickle', 'Vermicelli', 'Bread, Butter & Jam', 'Tea & Coffee'],
    lunch: ['Black Chana Masala Fry', 'Palak Paneer', 'Chapati', 'Steam Rice', 'Dal Tadka', 'Rasam', 'Buttermilk', 'Salad, Papad & Pickle'],
    snacks: ['Dhokla', 'Tea & Coffee', 'Fruits'],
    dinner: ['Dal Makhani', 'Jeera Rice', 'Methi Aloo Sabzi', 'Chapati', 'Salad & Pickle', 'Jalebi']
  },
  {
    id: 'menu-tue',
    date: '2026-10-06',
    dayName: 'Tuesday',
    breakfast: ['Idli Wada Sambar', 'Tomato Spicy Chutney', 'Bread, Butter & Jam', 'Tea & Coffee'],
    lunch: ['Soyabean Dum Aloo', 'Dal Fry', 'Steam Rice', 'Chapati', 'Salad, Papad & Pickle', 'Boondi Raita', 'Sambhar'],
    snacks: ['Vada Pav', 'Green Chutney & Red Chutney', 'Deep Fried Green Chilli', 'Tea & Coffee'],
    dinner: ['Corn Capsicum Masala', 'Chana Dal', 'Jeera Rice', 'Chapati', 'Salad', 'Sevai Kheer']
  },
  {
    id: 'menu-wed',
    date: '2026-10-07',
    dayName: 'Wednesday',
    breakfast: ['Aloo Sabji & Poori', 'Poha', 'Bread, Butter & Jam', 'Tea & Coffee'],
    lunch: ['Cabbage Matar Dry', 'Kadhi Pakoda', 'Dal Fry', 'Chapati', 'Jeera Rice', 'Sambhar', 'Nimbu Paani', 'Chopped Onions & Papad'],
    snacks: ['Masala Maggi', 'Tea & Coffee'],
    dinner: ['Egg Masala', 'Kadhai Paneer', 'Dal Tadka', 'Steam Rice', 'Chapati', 'Salad & Pickle', 'Besan Barfi']
  },
  {
    id: 'menu-thu',
    date: '2026-10-08',
    dayName: 'Thursday',
    breakfast: ['Misal Pav', 'Upma', 'Farsan', 'Bread, Butter & Jam', 'Tea & Coffee'],
    lunch: ['Poori', 'Pindi Chole Masala', 'Green Peas Pulao', 'Lassi', 'Chopped Onions & Papad'],
    snacks: ['Hakka Noodles', 'Tea & Coffee'],
    dinner: ['Rajasthani Dahi', 'Sev Tamatar', 'Steam Rice', 'Chapati', 'Salad & Pickle', 'Dahi Vada']
  },
  {
    id: 'menu-fri',
    date: '2026-10-02',
    dayName: 'Friday',
    breakfast: ['Idli Wada Sambar', 'Tomato Spicy Chutney', 'Bread, Butter & Jam', 'Tea & Coffee'],
    lunch: ['Aloo Gobhi', 'Steam Rice', 'Dal Makhani', 'Chapati', 'Salad & Pickle', 'Rasam', 'Papad', 'Nimbu Paani'],
    snacks: ['White Bread Cutlet', 'Green Chutney', 'Fruits', 'Tea & Coffee'],
    dinner: ['Tomato Rice', 'Matki Gravy', 'Veg Kolhapuri', 'Chapati', 'Salad', 'Onion Raita', 'Shahi Tukda']
  },
  {
    id: 'menu-sat',
    date: '2026-10-03',
    dayName: 'Saturday',
    breakfast: ['Thepla', 'Upma Sev', 'Bread, Butter & Jam', 'Tea & Coffee'],
    lunch: ['Rajma Masala', 'Rajasthani Bhindi', 'Dal Masoor', 'Jeera Rice', 'Sambhar', 'Chapati', 'Salad & Papad', 'Curd'],
    snacks: ['Macaroni', 'Tea & Coffee'],
    dinner: ['Fried Rice', 'Egg Fried Rice', 'Manchurian Semi Gravy', 'Chopped Onion', 'Ice Cream']
  },
  {
    id: 'menu-sun',
    date: '2026-10-04',
    dayName: 'Sunday',
    breakfast: ['Tarri Poha', 'Chopped Onions', 'Boiled Egg', 'Banana', 'Bread Butter Jam', 'Tea & Coffee'],
    lunch: ['Aloo Puri', 'Veg Pulao', 'Methi Dal', 'Chopped Onion', 'Papad & Pickle', 'Lassi'],
    snacks: ['Kachori Chaat (Imly Chutney)', 'Tea & Coffee'],
    dinner: ['Paneer Do Payaza', 'Soyabean Spicy Biryani', 'Chopped Onion & Raita', 'Fruit Custard', 'Roti']
  }
];

// WEEKLY TIMETABLE (Managed in src/data/timetableData.ts)
export { WEEKLY_TIMETABLE as INITIAL_TIMETABLE, TIMETABLE_VERSION } from './timetableData';


export const INITIAL_GROUPS: StudentGroup[] = [
  // ========================================================
  // DIVISION A — OFFICIAL SBM GROUPS (1 TO 10)
  // ========================================================
  {
    id: 'grp-a-1',
    division: 'A',
    groupName: 'Group 1',
    leader: 'Sanjna .',
    assignedProject: 'FinTech Consumer Adoption Case Analysis',
    members: ["Sanjna .", "Thilak Tejaswini Vardhan Pasupureddy", "Laavanya Gupta", "Shruti Shruti", "Prathamesh Jadhav", "Navvya Goel"]
  },
  {
    id: 'grp-a-2',
    division: 'A',
    groupName: 'Group 2',
    leader: 'Aanchal Rawal',
    assignedProject: 'Rural Distribution Strategy for FMCG in Telangana',
    members: ["Aanchal Rawal", "Anupriya Yadav Yadav", "Indranil Pramanik", "Nanditha M N", "Sai Cherith Pinna", "Avishkar Patil"]
  },
  {
    id: 'grp-a-3',
    division: 'A',
    groupName: 'Group 3',
    leader: 'S Harsh Kumar',
    assignedProject: 'Capital Structure Optimization of Auto Ancillaries',
    members: ["S Harsh Kumar", "Aryan Gope", "Unnati Gupta", "Arindam Rajvardhan", "Arpit Sharan", "Dyuthikar A"]
  },
  {
    id: 'grp-a-4',
    division: 'A',
    groupName: 'Group 4',
    leader: 'Riddhika Buchasia',
    assignedProject: 'Market Entry Strategy for EV Two-Wheelers in Tier-2 India',
    members: ["Riddhika Buchasia", "Vidhi Daruka", "Manan Chobdar", "Sanskriti Verma", "Rishit Kumar", "Divanshu Saitia"]
  },
  {
    id: 'grp-a-5',
    division: 'A',
    groupName: 'Group 5',
    leader: 'Jaskirat Kaur Bhatia',
    assignedProject: 'Digital Transformation in Public Sector Banking',
    members: ["Jaskirat Kaur Bhatia", "Uthara C K", "Atharva Pawar", "Saachi Nandini", "Shabd R", "Tirth Shah"]
  },
  {
    id: 'grp-a-6',
    division: 'A',
    groupName: 'Group 6',
    leader: 'Sushmit Trivedi',
    assignedProject: 'Brand Repositioning & Omnichannel Retail Audit',
    members: ["Sushmit Trivedi", "Brahm Vandyopadhyay", "Abhinav Kumar", "Nikhil Majorwar", "Gourav Garg", "Moksh Vora"]
  },
  {
    id: 'grp-a-7',
    division: 'A',
    groupName: 'Group 7',
    leader: 'Rupesh Budati',
    assignedProject: 'ESG Framework & Sustainability in Indian Cement Sector',
    members: ["Rupesh Budati", "Chetan Sharma", "Prakhar Tiwari", "Krishna Nilesh Pandya", "Shristy Poddar", "Muskan Bagrecha"]
  },
  {
    id: 'grp-a-8',
    division: 'A',
    groupName: 'Group 8',
    leader: 'Sudarshan Jadhav',
    assignedProject: 'Startup Unit Economics & Growth Hacker Audit',
    members: ["Sudarshan Jadhav", "Abdul Lazim K", "Mayank Srivastava", "Mitali Baradiya", "Mehak Agarwal", "Calvin Dsouza"]
  },
  {
    id: 'grp-a-9',
    division: 'A',
    groupName: 'Group 9',
    leader: 'Shalini Mondal',
    assignedProject: 'Supply Chain Resilience & Vendor Rationalization Case',
    members: ["Shalini Mondal", "Aadya Agrawal", "Nishika Dudhoria", "Aditi Rath", "Yaashi Berelia"]
  },
  {
    id: 'grp-a-10',
    division: 'A',
    groupName: 'Group 10',
    leader: 'A R Vihaan',
    assignedProject: 'Customer Lifetime Value in Subscription Streaming Services',
    members: ["A R Vihaan", "Tanishk Joshi", "Vaishnavi Hunswadkar", "Zoya Mansuri", "Shanvi Sah"]
  },
  // ========================================================
  // DIVISION B — OFFICIAL SBM GROUPS (1 TO 10)
  // ========================================================
  {
    id: 'grp-b-1',
    division: 'B',
    groupName: 'Group 1',
    leader: 'Aviral Gangwar',
    assignedProject: 'FinTech Consumer Adoption Case Analysis',
    members: ["Aviral Gangwar", "Ajinkya Kale", "Preeti Shukla", "Sanskriti Dash", "Ritika Srivastava", "Garima Kedia"]
  },
  {
    id: 'grp-b-2',
    division: 'B',
    groupName: 'Group 2',
    leader: 'Jagannath Moharana',
    assignedProject: 'Rural Distribution Strategy for FMCG in Telangana',
    members: ["Jagannath Moharana", "Shreya Aswal", "Saurabh Prasad", "Sanya Mendiratta", "Vedanta Kumar", "Aryan Mahajan"]
  },
  {
    id: 'grp-b-3',
    division: 'B',
    groupName: 'Group 3',
    leader: 'Madhav Krishna Goel',
    assignedProject: 'Capital Structure Optimization of Auto Ancillaries',
    members: ["Madhav Krishna Goel", "Shloka Shetty", "Veneesha Thopil", "Shubham Srivastava", "Meet Nirania", "Sparsh Patel"]
  },
  {
    id: 'grp-b-4',
    division: 'B',
    groupName: 'Group 4',
    leader: 'Rahul Gupta',
    assignedProject: 'Market Entry Strategy for EV Two-Wheelers in Tier-2 India',
    members: ["Rahul Gupta", "Rikku Sharma", "Tavish Munjal", "Ruhaan Shyam", "Aditi Srivastava", "Anurag Sharma"]
  },
  {
    id: 'grp-b-5',
    division: 'B',
    groupName: 'Group 5',
    leader: 'Rajani Keshri',
    assignedProject: 'Digital Transformation in Public Sector Banking',
    members: ["Rajani Keshri", "Tanish Gupta", "Deepali Gupta", "Muskan Somani", "Veenu Shekhawat", "Nilesh A"]
  },
  {
    id: 'grp-b-6',
    division: 'B',
    groupName: 'Group 6',
    leader: 'Amogh Wadikar',
    assignedProject: 'Brand Repositioning & Omnichannel Retail Audit',
    members: ["Amogh Wadikar", "Simran Parialy", "Prachi Sethi", "Jasmine Dixit", "Devv Kachhela", "Parth Jain"]
  },
  {
    id: 'grp-b-7',
    division: 'B',
    groupName: 'Group 7',
    leader: 'Vasu Singhal',
    assignedProject: 'ESG Framework & Sustainability in Indian Cement Sector',
    members: ["Vasu Singhal", "Tresa Susan Varghese", "Siddharth Pandey", "B Abishek", "Avinish Kumar Jha", "Aakash Sevnan Jai Kumar"]
  },
  {
    id: 'grp-b-8',
    division: 'B',
    groupName: 'Group 8',
    leader: 'Anshuman Mishra',
    assignedProject: 'Startup Unit Economics & Growth Hacker Audit',
    members: ["Anshuman Mishra", "Atharva Chandavale", "Gorthy Sai Sruthi", "Lakshya Bhatnagar", "Deepti Singh Gaur", "Vishesh Saini"]
  },
  {
    id: 'grp-b-9',
    division: 'B',
    groupName: 'Group 9',
    leader: 'Harsha Vardhan Pothina',
    assignedProject: 'Supply Chain Resilience & Vendor Rationalization Case',
    members: ["Harsha Vardhan Pothina", "Monika Verma", "Rishita Singh", "Archita Nagpal", "Gurleen Hunjan", "Dheeraj Modi"]
  },
  {
    id: 'grp-b-10',
    division: 'B',
    groupName: 'Group 10',
    leader: 'Aarya Shrivastava',
    assignedProject: 'Customer Lifetime Value in Subscription Streaming Services',
    members: ["Aarya Shrivastava", "Kaushiki Bhadouria", "Harshil Jhingran", "Mannar Vibhaykrishna Naidu", "Rajanikant Kale", "Rashi Hurkat"]
  },
  // ========================================================
  // DIVISION C — OFFICIAL SBM GROUPS (1 TO 10)
  // ========================================================
  {
    id: 'grp-c-1',
    division: 'C',
    groupName: 'Group 1',
    leader: 'Kajal Verma',
    assignedProject: 'FinTech Consumer Adoption Case Analysis',
    members: ["Kajal Verma", "Aditya Kumar", "Kashish Gupta", "Ronit Mehta", "Khushi Soni", "Anirudh Singh Pawar"]
  },
  {
    id: 'grp-c-2',
    division: 'C',
    groupName: 'Group 2',
    leader: 'Pulkit Tikmani',
    assignedProject: 'Rural Distribution Strategy for FMCG in Telangana',
    members: ["Pulkit Tikmani", "Lavanya Malhotra", "Joseph Anto M", "Srikrishnan H", "Raghav Laddha", "Sharan Santhosh"]
  },
  {
    id: 'grp-c-3',
    division: 'C',
    groupName: 'Group 3',
    leader: 'Tanmaye Nainala',
    assignedProject: 'Capital Structure Optimization of Auto Ancillaries',
    members: ["Tanmaye Nainala", "Parantap Jesalpura", "Harshit Marthak", "Chrisann Henriques", "Aashita Asthana", "Disha Dua"]
  },
  {
    id: 'grp-c-4',
    division: 'C',
    groupName: 'Group 4',
    leader: 'Paul Varghese',
    assignedProject: 'Market Entry Strategy for EV Two-Wheelers in Tier-2 India',
    members: ["Paul Varghese", "Ayush Srivastava", "Parth Srivastava", "Vineet Agarwal", "Diwakar Tiwary", "Aryaman Drona"]
  },
  {
    id: 'grp-c-5',
    division: 'C',
    groupName: 'Group 5',
    leader: 'Nikhil Dunna',
    assignedProject: 'Digital Transformation in Public Sector Banking',
    members: ["Nikhil Dunna", "Sachin Dayal", "Krishna Soni", "Nisha Parmar", "Himisha Mehta", "Gaurav Saindane"]
  },
  {
    id: 'grp-c-6',
    division: 'C',
    groupName: 'Group 6',
    leader: 'Tushar Walia',
    assignedProject: 'Brand Repositioning & Omnichannel Retail Audit',
    members: ["Tushar Walia", "Sneha Sharma", "Ujjwal Pathak", "Aipallavi Mohanty", "Vani Mittal", "Siddharth Pandey"]
  },
  {
    id: 'grp-c-7',
    division: 'C',
    groupName: 'Group 7',
    leader: 'Aariva Kaneria',
    assignedProject: 'ESG Framework & Sustainability in Indian Cement Sector',
    members: ["Aariva Kaneria", "Garv Goyal", "Shail Shah", "Shruti Beria", "Aayushi Mahawar", "Arnav Bhatnagar"]
  },
  {
    id: 'grp-c-8',
    division: 'C',
    groupName: 'Group 8',
    leader: 'Anushka Dutta',
    assignedProject: 'Startup Unit Economics & Growth Hacker Audit',
    members: ["Anushka Dutta", "Niya Nephin", "Kashish Yadav", "Priyanshu Pritesh", "Khushi Rajak", "Mahak Lohia"]
  },
  {
    id: 'grp-c-9',
    division: 'C',
    groupName: 'Group 9',
    leader: 'Zigyasha Somani',
    assignedProject: 'Supply Chain Resilience & Vendor Rationalization Case',
    members: ["Zigyasha Somani", "Nehanshi Laddha", "Anagha Toplay", "Monish Chouhan", "Nupur Kumari", "Ameya More"]
  },
  {
    id: 'grp-c-10',
    division: 'C',
    groupName: 'Group 10',
    leader: 'Tanmay Dubey',
    assignedProject: 'Customer Lifetime Value in Subscription Streaming Services',
    members: ["Tanmay Dubey", "Naman Mittal", "Simran Surana", "Aditya Tyagi", "Abhinav M"]
  },
  // ========================================================
  // DIVISION D — OFFICIAL SBM GROUPS (1 TO 10)
  // ========================================================
  {
    id: 'grp-d-1',
    division: 'D',
    groupName: 'Group 1',
    leader: 'Dvija Shukla',
    assignedProject: 'FinTech Consumer Adoption Case Analysis',
    members: ["Dvija Shukla", "Divyansh Gadia", "Yashraj Saini", "Harneet Kaur", "Simran .", "Amirtha A"]
  },
  {
    id: 'grp-d-2',
    division: 'D',
    groupName: 'Group 2',
    leader: 'Ansh Garg',
    assignedProject: 'Rural Distribution Strategy for FMCG in Telangana',
    members: ["Ansh Garg", "Preksha Ulavapalli", "Tanya Tiwari", "Rakesh Mehta", "Kartik Babde", "Vedant Vakharia"]
  },
  {
    id: 'grp-d-3',
    division: 'D',
    groupName: 'Group 3',
    leader: 'Stuti Jha',
    assignedProject: 'Capital Structure Optimization of Auto Ancillaries',
    members: ["Stuti Jha", "Paridhi Agrawal", "Het Bhatt", "Aarathi B Nair", "Palak Bansal", "Sanjay Chandramouli"]
  },
  {
    id: 'grp-d-4',
    division: 'D',
    groupName: 'Group 4',
    leader: 'Nandita Khemka',
    assignedProject: 'Market Entry Strategy for EV Two-Wheelers in Tier-2 India',
    members: ["Nandita Khemka", "Shivang Aggarwal", "Riya Jain", "Tejaswini Bhandarkar", "Sarthak Sane", "Rohit Kothari"]
  },
  {
    id: 'grp-d-5',
    division: 'D',
    groupName: 'Group 5',
    leader: 'Khushboo Munjal',
    assignedProject: 'Digital Transformation in Public Sector Banking',
    members: ["Khushboo Munjal", "Anushka Agrawal", "Satakshi Kumari", "Devanshi Maharwal", "Saksham Jain", "Harshvardhan Kanyal"]
  },
  {
    id: 'grp-d-6',
    division: 'D',
    groupName: 'Group 6',
    leader: 'Mukeesh Kanna',
    assignedProject: 'Brand Repositioning & Omnichannel Retail Audit',
    members: ["Mukeesh Kanna", "Sparsh Vaish", "Saptak Das", "Bhawya Hirawat", "Shibani Choudhury", "Pulkit Kedia"]
  },
  {
    id: 'grp-d-7',
    division: 'D',
    groupName: 'Group 7',
    leader: 'Shailja Singh',
    assignedProject: 'ESG Framework & Sustainability in Indian Cement Sector',
    members: ["Shailja Singh", "Mehul Pathania", "Dev Pundir", "Ishan Mittal", "Ritika Gupta", "Nirvair Saluja"]
  },
  {
    id: 'grp-d-8',
    division: 'D',
    groupName: 'Group 8',
    leader: 'Tanushree Kulkarni',
    assignedProject: 'Startup Unit Economics & Growth Hacker Audit',
    members: ["Tanushree Kulkarni", "Jiya Goel", "Pranav Pandey", "Anubhav Sircar", "Dibyesh Gupta", "Gaurika Verma"]
  },
  {
    id: 'grp-d-9',
    division: 'D',
    groupName: 'Group 9',
    leader: 'Aaryan Varhade',
    assignedProject: 'Supply Chain Resilience & Vendor Rationalization Case',
    members: ["Aaryan Varhade", "Naina .", "Riya Desai", "Shivank Goel", "Manjot Singh", "Faheem Abdulla"]
  },
  {
    id: 'grp-d-10',
    division: 'D',
    groupName: 'Group 10',
    leader: 'Milaan Choudhary',
    assignedProject: 'Customer Lifetime Value in Subscription Streaming Services',
    members: ["Milaan Choudhary", "Sejuti Bhaumik", "Chirag M", "Vineet Shekhawat", "Siddarth Kadali"]
  },
  // ========================================================
  // DIVISION E — OFFICIAL SBM GROUPS (1 TO 10)
  // ========================================================
  {
    id: 'grp-e-1',
    division: 'E',
    groupName: 'Group 1',
    leader: 'Saloni Upadhyay',
    assignedProject: 'FinTech Consumer Adoption Case Analysis',
    members: ["Saloni Upadhyay", "Saurabh Goyal", "Suvra Swaviman Mishra", "Cheshta Sachdeva", "Shalvak Dalal", "Akshad Sonawane"]
  },
  {
    id: 'grp-e-2',
    division: 'E',
    groupName: 'Group 2',
    leader: 'Fiyanshu Motwani',
    assignedProject: 'Rural Distribution Strategy for FMCG in Telangana',
    members: ["Fiyanshu Motwani", "Harsh Agarwal", "Anushka Nag", "Madhura Joshi", "Guan Jain", "Amartya Narayan"]
  },
  {
    id: 'grp-e-3',
    division: 'E',
    groupName: 'Group 3',
    leader: 'Tanmay Agarwal',
    assignedProject: 'Capital Structure Optimization of Auto Ancillaries',
    members: ["Tanmay Agarwal", "Aryan Gargava", "Tanisha Varyani", "Kasak Sahajwani", "Yash Galani", "Gagan Patle"]
  },
  {
    id: 'grp-e-4',
    division: 'E',
    groupName: 'Group 4',
    leader: 'Anjali Kandi',
    assignedProject: 'Market Entry Strategy for EV Two-Wheelers in Tier-2 India',
    members: ["Anjali Kandi", "Nikhil Narang", "Viveka Agarwal", "Subhechha Mukherjee", "Karanam Naga Ramya Deepika", "Mutyala Vijaya"]
  },
  {
    id: 'grp-e-5',
    division: 'E',
    groupName: 'Group 5',
    leader: 'Ashutosh Ambekar',
    assignedProject: 'Digital Transformation in Public Sector Banking',
    members: ["Ashutosh Ambekar", "Raunak Jena", "Adtiya Kumar Jain", "N Yaswanth Kumar", "Aditi Narwal"]
  },
  {
    id: 'grp-e-6',
    division: 'E',
    groupName: 'Group 6',
    leader: 'Animesh Srivastava',
    assignedProject: 'Brand Repositioning & Omnichannel Retail Audit',
    members: ["Animesh Srivastava", "Sovit Kumar Bhadani", "Gautam Vangala", "Mitali Gupta", "Sidhant Kakkar"]
  },
  {
    id: 'grp-e-7',
    division: 'E',
    groupName: 'Group 7',
    leader: 'Agrima Verma',
    assignedProject: 'ESG Framework & Sustainability in Indian Cement Sector',
    members: ["Agrima Verma", "Jaishiv Dumasia", "Kunal Tyagi", "Mansi Dadhich", "Rishi Khandelwal"]
  },
  {
    id: 'grp-e-8',
    division: 'E',
    groupName: 'Group 8',
    leader: 'Soham Sarade',
    assignedProject: 'Startup Unit Economics & Growth Hacker Audit',
    members: ["Soham Sarade", "Kamakshi Dusad", "Aman Pandey", "Dakshita Bapna", "Lea Mathew"]
  },
  {
    id: 'grp-e-9',
    division: 'E',
    groupName: 'Group 9',
    leader: 'Rishab Veer Kumaran R',
    assignedProject: 'Supply Chain Resilience & Vendor Rationalization Case',
    members: ["Rishab Veer Kumaran R", "Sneha Malik", "Shivansh Soley", "Sai Charitha Aluru", "Pavan Preetham Peela"]
  },
  {
    id: 'grp-e-10',
    division: 'E',
    groupName: 'Group 10',
    leader: 'Abhijeet Bohra M R',
    assignedProject: 'Customer Lifetime Value in Subscription Streaming Services',
    members: ["Abhijeet Bohra M R", "Chhavi Gupta", "Vrinda Samnohtra", "Nalin Aneja", "Krima Gandhi"]
  },
];

export const INITIAL_DEADLINES: DeadlineItem[] = [
  {
    id: 'dl-1',
    title: 'Managerial Economics Problem Set 3',
    subject: 'Managerial Economics',
    description: 'Solve questions 4 to 12 on Monopoly Pricing & Elasticity calculations. Submit on portal.',
    dueDate: '2026-10-02',
    dueTime: '23:59',
    priority: 'Urgent',
    faculty: 'Dr. K. Srinivas Rao',
    division: 'ALL'
  },
  {
    id: 'dl-2',
    title: 'HBR Case Submission: Mountain Man Brewing Co.',
    subject: 'Marketing Management I',
    description: 'Group deck (max 6 slides) evaluating launch of Mountain Man Light beer and brand equity risks.',
    dueDate: '2026-10-03',
    dueTime: '17:00',
    priority: 'High',
    faculty: 'Dr. Pradeep Narayanan',
    division: 'ALL'
  },
  {
    id: 'dl-3',
    title: 'Financial Statements Excel Workbook Assignment',
    subject: 'Financial Accounting & Reporting',
    description: 'Horizontal & vertical analysis of Tata Motors vs Mahindra & Mahindra FY25 annual reports.',
    dueDate: '2026-10-05',
    dueTime: '23:59',
    priority: 'Medium',
    faculty: 'Prof. M. K. Sharma',
    division: 'ALL'
  },
  {
    id: 'dl-4',
    title: 'CCL Field Action NGO Partner Selection Note',
    subject: 'Corporate Citizenship & Leadership',
    description: 'Submit 2-page brief on chosen Hyderabad NGO, social impact problem statement and project scope.',
    dueDate: '2026-10-08',
    dueTime: '18:00',
    priority: 'Medium',
    faculty: 'Prof. Anindita Sengupta',
    division: 'ALL'
  }
];

export const INITIAL_ACTIVITIES: ClubActivity[] = [
  {
    id: 'act-1',
    title: 'The Great Hyderabad Stock Pitch 2026 Briefing',
    clubName: 'FinShastra - The Finance Club',
    date: '2026-10-02',
    time: '17:45 - 19:00',
    location: 'Auditorium 2 (Main Campus)',
    description: 'Annual inter-division equity research & stock pitch challenge. Guidelines on DCF valuation modeling and presentation rubric.',
    registrationLink: 'https://forms.gle/finshastra-stock-pitch-2026',
    isImportant: true
  },
  {
    id: 'act-2',
    title: 'Brand Wars: Live Case Solving Workshop',
    clubName: 'Mark-X - Marketing Committee',
    date: '2026-10-02',
    time: '19:15 - 20:30',
    location: 'Seminar Hall 1',
    description: 'Crack FMCG product launch puzzles under 30 minutes with alumni mentors from Unilever and P&G.',
    registrationLink: 'https://forms.gle/markx-brand-wars',
    isImportant: false
  },
  {
    id: 'act-3',
    title: 'Toastmasters NMIMS Chapter: Impromptu Speaking & Table Topics',
    clubName: 'Toastmasters International Club',
    date: '2026-10-03',
    time: '16:00 - 17:30',
    location: 'Classroom L01',
    description: 'Overcome interview anxiety and master impromptu speaking for summer internship interviews.',
    isImportant: false
  },
  {
    id: 'act-4',
    title: 'SIP Placement Readiness & Resume Verification Camp',
    clubName: 'Placement Committee (PlaceCom)',
    date: '2026-10-04',
    time: '10:00 - 18:00',
    location: 'Board Room & MDP Hall',
    description: 'Mandatory verification of one-page summer internship CVs and domain preference orientation.',
    isImportant: true
  }
];

export const INITIAL_HOLIDAYS: CollegeHoliday[] = [
  {
    id: 'hol-1',
    date: '2026-01-01',
    title: 'New Year',
    description: 'New Year holiday observance across NMIMS campuses (Thursday).',
    type: 'Festival'
  },
  {
    id: 'hol-2',
    date: '2026-01-14',
    title: 'Makar Sankranti',
    description: 'Traditional harvest festival celebration (Wednesday).',
    type: 'Festival'
  },
  {
    id: 'hol-3',
    date: '2026-01-26',
    title: 'Republic Day',
    description: 'National Republic Day holiday with campus flag hoisting at 08:30 AM (Monday).',
    type: 'National'
  },
  {
    id: 'hol-4',
    date: '2026-02-15',
    title: 'Mahashivratri',
    description: 'Celebration of Mahashivratri (Sunday holiday).',
    type: 'Festival'
  },
  {
    id: 'hol-5',
    date: '2026-03-03',
    title: 'Holi',
    description: 'Festival of Colours celebration (Tuesday).',
    type: 'Festival'
  },
  {
    id: 'hol-6',
    date: '2026-03-19',
    title: 'Ugadi',
    description: 'Telugu New Year festive holiday (Thursday).',
    type: 'Festival'
  },
  {
    id: 'hol-7',
    date: '2026-04-03',
    title: 'Good Friday',
    description: 'Christian holy day commemoration (Friday).',
    type: 'Festival'
  },
  {
    id: 'hol-8',
    date: '2026-05-28',
    title: 'Bakri Eid',
    description: 'Islamic festival of sacrifice observance (Thursday).',
    type: 'Festival'
  },
  {
    id: 'hol-9',
    date: '2026-08-15',
    title: 'Independence Day',
    description: 'National Independence Day commemoration ceremony (Saturday holiday).',
    type: 'National'
  },
  {
    id: 'hol-10',
    date: '2026-09-14',
    title: 'Ganesh Chaturthi',
    description: 'Vinayaka Chaturthi festival holiday (Monday).',
    type: 'Festival'
  },
  {
    id: 'hol-11',
    date: '2026-10-02',
    title: 'Gandhi Jayanti',
    description: 'National holiday honoring Mahatma Gandhi (Friday).',
    type: 'National'
  },
  {
    id: 'hol-12',
    date: '2026-10-20',
    title: 'Dussehra',
    description: 'Vijayadashami festival celebration (Tuesday).',
    type: 'Festival'
  },
  {
    id: 'hol-13',
    date: '2026-11-09',
    title: 'Diwali',
    description: 'Deepavali Festival of Lights (Monday).',
    type: 'Festival'
  },
  {
    id: 'hol-14',
    date: '2026-11-10',
    title: 'Diwali (Balipratipada)',
    description: 'Balipratipada holiday (Tuesday).',
    type: 'Festival'
  },
  {
    id: 'hol-15',
    date: '2026-11-11',
    title: 'Diwali (Bhaubeej)',
    description: 'Bhaubeej festive holiday (Wednesday).',
    type: 'Festival'
  },
  {
    id: 'hol-16',
    date: '2026-11-24',
    title: 'Guru Nanak Jayanti',
    description: 'Prakash Gurpurab of Sri Guru Nanak Dev Ji (Tuesday).',
    type: 'Festival'
  },
  {
    id: 'hol-17',
    date: '2026-12-25',
    title: 'Christmas',
    description: 'Christmas celebration and winter festive holiday (Friday).',
    type: 'Festival'
  }
];

export const INITIAL_EXAMINATIONS: Examination[] = [
  {
    id: 'ex-1',
    examName: 'Trimester I Mid-Term Examination',
    subject: 'Financial Accounting & Analysis',
    date: '2026-10-14',
    startTime: '10:00',
    endTime: '12:00',
    location: 'Exam Hall A & B (Academic Block)',
    instructions: 'Open notes & non-programmable financial calculators allowed. Seating chart posted on notice board.'
  },
  {
    id: 'ex-2',
    examName: 'Trimester I Mid-Term Examination',
    subject: 'Managerial Economics',
    date: '2026-10-15',
    startTime: '10:00',
    endTime: '12:00',
    location: 'Exam Hall A & B',
    instructions: 'Closed book exam. 20 MCQs + 3 Analytical Numerical Questions.'
  },
  {
    id: 'ex-3',
    examName: 'Trimester I Mid-Term Examination',
    subject: 'Marketing Management I',
    date: '2026-10-16',
    startTime: '10:00',
    endTime: '12:00',
    location: 'Exam Hall A & B',
    instructions: 'Comprehensive business case study analysis with segmentation & 4Ps formulation.'
  },
  {
    id: 'ex-4',
    examName: 'Trimester I Mid-Term Examination',
    subject: 'Business Statistics & Analytics',
    date: '2026-10-17',
    startTime: '10:00',
    endTime: '12:00',
    location: 'Computer Lab 1 & 2',
    instructions: 'Practical statistical modeling in Excel (Regression, Hypothesis Testing, ANOVA).'
  },
  {
    id: 'ex-5',
    examName: 'Trimester I End-Term Examination',
    subject: 'Corporate Citizenship & Leadership (CCL)',
    date: '2026-11-18',
    startTime: '14:00',
    endTime: '16:00',
    location: 'Main Auditorium',
    instructions: 'Final reflective viva and case analysis.'
  }
];

export const INITIAL_CONTACTS: ImportantContact[] = [
  // --- 24x7 MEDICAL & EMERGENCY AMBULANCE ---
  {
    id: 'con-med-nurse',
    name: 'Sunitha',
    designation: 'Staff Nurse',
    department: 'Medical Support',
    phoneNumber: '9963756049',
    email: 'medical.hyd@nmims.edu',
    office: 'Campus Health Center'
  },
  {
    id: 'con-med-center',
    name: 'Campus Health Center & First Aid Desk',
    designation: 'Medical Assistance & Student Health Center',
    department: 'Medical Support',
    phoneNumber: '9963756049',
    email: 'medical.hyd@nmims.edu',
    office: 'Campus Health Center (Ground Floor)'
  },
  {
    id: 'con-amb-1',
    name: 'Anjaneyulu',
    designation: 'Ambulance Driver (Primary)',
    department: 'Drivers',
    phoneNumber: '8790656478',
    email: '',
    office: '24x7 Campus Ambulance Bay'
  },
  {
    id: 'con-amb-2',
    name: 'M. Mallesh',
    designation: 'Ambulance Driver (Shift)',
    department: 'Drivers',
    phoneNumber: '9542308304',
    email: '',
    office: '24x7 Campus Ambulance Bay'
  },
  {
    id: 'con-med-hosp',
    name: 'SVS Medical College & Emergency Hospital',
    designation: 'Nearest Multi-Speciality & Trauma Care (24x7)',
    department: 'Medical Support',
    phoneNumber: '08542-231166 / 08542-231177',
    email: 'info@svsmc.edu.in',
    office: 'Yenugonda, Mahabubnagar (Emergency Bay)'
  },
  {
    id: 'con-med-108',
    name: 'Government Emergency Ambulance (Telangana)',
    designation: 'State 24x7 Emergency Medical Response',
    department: 'Medical Support',
    phoneNumber: '108',
    email: '',
    office: 'Toll-Free Emergency Medical Service'
  },

  // --- SECURITY & POLICE EMERGENCY ---
  {
    id: 'con-sec-1',
    name: 'Security Control Room',
    designation: 'Campus Security In-Charge (Main Gate 1)',
    department: 'Security',
    phoneNumber: '7347546314',
    email: 'security.hyd@nmims.edu',
    office: 'Main Security Gate 1 Control Room'
  },
  {
    id: 'con-sec-2',
    name: 'ASO Officers (Madav / Kishore / Jairam)',
    designation: 'Assistant Security Officers (ASO)',
    department: 'Security',
    phoneNumber: '9570560098 / 7995070756 / 8096341551',
    email: 'security.hyd@nmims.edu',
    office: 'Security Office, Main Campus Gate'
  },
  {
    id: 'con-sec-police',
    name: 'Jadcherla Police Station',
    designation: 'Station House Officer (SHO) & Local Police',
    department: 'Security',
    phoneNumber: '08542-257233 / 100',
    email: '',
    office: 'Jadcherla Police Station, Mahabubnagar'
  },
  {
    id: 'con-sec-112',
    name: 'National Emergency Helpline (ERSS)',
    designation: 'All-India Police, Medical & Fire Emergency',
    department: 'Security',
    phoneNumber: '112',
    email: '',
    office: 'National Emergency Response Support System'
  },
  {
    id: 'con-fire-1',
    name: 'Md. Karim',
    designation: 'Campus Fire & Safety Officer',
    department: 'Fire and Safety',
    phoneNumber: '8519821611',
    email: '',
    office: 'Fire & Safety Command Cell'
  },
  {
    id: 'con-fire-station',
    name: 'Jadcherla Fire Station',
    designation: 'Emergency Fire & Rescue Services',
    department: 'Fire and Safety',
    phoneNumber: '08542-257101 / 101',
    email: '',
    office: 'Fire Station, Jadcherla'
  },

  // --- ANTI-RAGGING, STUDENT GRIEVANCE & WOMEN SAFETY ---
  {
    id: 'con-anti-ragging',
    name: 'National Anti-Ragging Helpline',
    designation: '24x7 Toll-Free UGC Anti-Ragging Cell',
    department: 'Administration',
    phoneNumber: '1800-180-5522',
    email: 'helpline@antiragging.in',
    office: 'UGC National Anti-Ragging Monitoring Agency'
  },
  {
    id: 'con-grievance-hyd',
    name: 'Campus Anti-Ragging & Disciplinary Committee',
    designation: 'Convener & Student Welfare Committee',
    department: 'Administration',
    phoneNumber: '7980692214',
    email: 'antiragging.hyd@nmims.edu',
    office: 'Directorate Wing, SVKM NMIMS Hyderabad'
  },
  {
    id: 'con-icc-women',
    name: 'Internal Complaints Committee (ICC)',
    designation: 'Women Safety & Anti-Harassment Cell',
    department: 'Administration',
    phoneNumber: '040-27004842',
    email: 'icc.hyd@nmims.edu',
    office: 'Gender Sensitization & ICC Cell'
  },
  {
    id: 'con-she-teams',
    name: 'Telangana SHE Teams (Women Safety)',
    designation: 'Special Women Safety Cell (24x7 Helpline)',
    department: 'Security',
    phoneNumber: '9490616555 / 181',
    email: 'sheteamstelangana@gmail.com',
    office: 'Cyberabad / Mahabubnagar Police Commission'
  },
  {
    id: 'con-counseling',
    name: 'Student Wellness & Counseling Support',
    designation: 'Campus Psychologist & Emotional Wellness',
    department: 'Administration',
    phoneNumber: '040-27004842',
    email: 'counselor.hyd@nmims.edu',
    office: 'Student Wellness Center, Academic Block'
  },

  // --- CAMPUS ADMINISTRATION & ACADEMIC SECRETARIAT ---
  {
    id: 'con-acad-1',
    name: 'Dr. Siddharth Sengupta',
    designation: 'Director & Campus Head',
    department: 'Administration',
    phoneNumber: '040-27004842',
    email: 'director.hyderabad@nmims.edu',
    office: "Director's Suite, 2nd Floor, Admin Wing"
  },
  {
    id: 'con-admin-bijan',
    name: 'Mr. Bijan Mitra',
    designation: 'Campus Administration Officer & Facility Head',
    department: 'Administration',
    phoneNumber: '7980692214',
    email: 'bijan.mitra@nmims.edu',
    office: 'Campus Administration Wing, Ground Floor'
  },
  {
    id: 'con-acad-2',
    name: 'Dr. Meenakshi Sundaram',
    designation: 'Program Chairperson - MBA',
    department: 'Administration',
    phoneNumber: '040-27015556',
    email: 'mba.chairperson.hyd@nmims.edu',
    office: 'School of Business Management, Room 204'
  },
  {
    id: 'con-acad-prog',
    name: 'MBA Academic Program Office',
    designation: 'Academic Secretariat & Program Coordinators',
    department: 'Administration',
    phoneNumber: '040-27004842',
    email: 'hyd.academic@nmims.edu',
    office: 'Academic Secretariat, Ground Floor'
  },
  {
    id: 'con-acad-coe',
    name: 'Controller of Examinations (CoE)',
    designation: 'Examination Secretariat & Results In-Charge',
    department: 'Administration',
    phoneNumber: '040-27004842',
    email: 'examcell.hyderabad@nmims.edu',
    office: 'Exam Cell Office, Room 108'
  },
  {
    id: 'con-admin-accounts',
    name: 'Accounts & Student Fee Section',
    designation: 'Finance Officer & Student Billing Desk',
    department: 'Administration',
    phoneNumber: '040-27004842',
    email: 'accounts.hyd@nmims.edu',
    office: 'Accounts Office, Admin Wing Room 104'
  },
  {
    id: 'con-admin-crc',
    name: 'Corporate Relations & Placement Cell (CRC)',
    designation: 'Head - Corporate Placements & SIP Deliverables',
    department: 'Administration',
    phoneNumber: '040-27004842',
    email: 'crc.hyd@nmims.edu',
    office: 'Placement Secretariat, First Floor'
  },
  {
    id: 'con-admin-reception',
    name: 'Campus Reception & General Enquiry',
    designation: 'SVKM NMIMS Hyderabad Information Desk',
    department: 'Administration',
    phoneNumber: '040-27004842 / 040-27015556',
    email: 'hyderabad@nmims.edu',
    office: 'Main Campus Entrance Lobby'
  },

  // --- HOSTEL / RESIDENCY LIFE ---
  {
    id: 'con-host-1',
    name: 'Ajay',
    designation: 'Warden (Boys Hostel Block A & B)',
    department: 'Hostel / Residency',
    phoneNumber: '9642076986',
    email: 'warden.boys@nmims.edu',
    office: 'Boys Hostel Office'
  },
  {
    id: 'con-host-2',
    name: 'Sai',
    designation: 'Warden (Boys Hostel Block C)',
    department: 'Hostel / Residency',
    phoneNumber: '9121555040',
    email: 'warden.boys@nmims.edu',
    office: 'Boys Hostel Office'
  },
  {
    id: 'con-host-3',
    name: 'Savitha',
    designation: 'Warden (Girls Hostel Block 1)',
    department: 'Hostel / Residency',
    phoneNumber: '6281306160',
    email: 'warden.girls@nmims.edu',
    office: 'Girls Hostel Office'
  },
  {
    id: 'con-host-4',
    name: 'Chandrakala',
    designation: 'Warden (Girls Hostel Block 2)',
    department: 'Hostel / Residency',
    phoneNumber: '9949743032',
    email: 'warden.girls@nmims.edu',
    office: 'Girls Hostel Office'
  },
  {
    id: 'con-host-5',
    name: 'Chanakya',
    designation: 'Rector (Boys Hostel)',
    department: 'Hostel / Residency',
    phoneNumber: '8463917030',
    email: '',
    office: 'Boys Hostel Block'
  },
  {
    id: 'con-host-7',
    name: 'Chennaiah',
    designation: 'Housekeeping Supervisor',
    department: 'Hostel / Residency',
    phoneNumber: '9705810554',
    email: '',
    office: 'Hostel Housekeeping Control Desk'
  },
  {
    id: 'con-host-8',
    name: 'Santosh',
    designation: 'Housekeeping In-Charge',
    department: 'Hostel / Residency',
    phoneNumber: '9063612348',
    email: '',
    office: 'Hostel Housekeeping Office'
  },

  // --- IT INFRASTRUCTURE & SUPPORT ---
  {
    id: 'con-it-1',
    name: 'Annaji',
    designation: 'IT Systems Engineer',
    department: 'IT',
    phoneNumber: '9348355595',
    email: 'ithelpdesk.hyd@nmims.edu',
    office: 'IT Server Room, Academic Block'
  },
  {
    id: 'con-it-2',
    name: 'Jaiprakash',
    designation: 'Network & Systems Engineer',
    department: 'IT',
    phoneNumber: '9959078360',
    email: 'ithelpdesk.hyd@nmims.edu',
    office: 'IT Data Center, Academic Block'
  },

  // --- MAINTENANCE & FACILITIES ---
  {
    id: 'con-maint-1',
    name: 'Srinivas',
    designation: 'Campus Maintenance Engineer',
    department: 'Maintenance',
    phoneNumber: '9390590339',
    email: '',
    office: 'Engineering Office'
  },
  {
    id: 'con-maint-2',
    name: 'Babulal',
    designation: 'Maintenance Supervisor',
    department: 'Maintenance',
    phoneNumber: '9705166162',
    email: '',
    office: 'Maintenance Supervisor Desk'
  },
  {
    id: 'con-maint-3',
    name: 'Yusuf',
    designation: 'HVAC & Central AC Specialist',
    department: 'Maintenance',
    phoneNumber: '6300145175',
    email: '',
    office: 'HVAC Plant Room'
  },
  {
    id: 'con-maint-4',
    name: 'Ramalingaiah',
    designation: 'Campus Electrician',
    department: 'Maintenance',
    phoneNumber: '9908137010',
    email: '',
    office: 'Electrical Substation'
  },
  {
    id: 'con-maint-5',
    name: 'Hasam',
    designation: 'Campus Plumber',
    department: 'Maintenance',
    phoneNumber: '9949189767',
    email: '',
    office: 'Plumbing Bay'
  },
  {
    id: 'con-maint-6',
    name: 'Varaprasad',
    designation: 'Campus Carpenter',
    department: 'Maintenance',
    phoneNumber: '9515592738',
    email: '',
    office: 'Carpentry Workshop'
  },
  {
    id: 'con-maint-7',
    name: 'Rahmath',
    designation: 'Maintenance Staff',
    department: 'Maintenance',
    phoneNumber: '9581235427',
    email: '',
    office: 'Maintenance Section'
  },
  {
    id: 'con-maint-8',
    name: 'Gopal',
    designation: 'Maintenance Staff',
    department: 'Maintenance',
    phoneNumber: '6301358740',
    email: '',
    office: 'Maintenance Section'
  },
  {
    id: 'con-maint-9',
    name: 'Govardhan',
    designation: 'Maintenance Staff',
    department: 'Maintenance',
    phoneNumber: '9391636781',
    email: '',
    office: 'Maintenance Section'
  },
  {
    id: 'con-maint-10',
    name: 'Akshay',
    designation: 'Maintenance Staff',
    department: 'Maintenance',
    phoneNumber: '7020257371',
    email: '',
    office: 'Maintenance Section'
  },
  {
    id: 'con-maint-11',
    name: 'Md. Akheel',
    designation: 'Maintenance Staff',
    department: 'Maintenance',
    phoneNumber: '9673866014',
    email: '',
    office: 'Maintenance Section'
  },
  {
    id: 'con-maint-12',
    name: 'Sagar',
    designation: 'Maintenance Staff',
    department: 'Maintenance',
    phoneNumber: '9673554482',
    email: '',
    office: 'Maintenance Section'
  },
  {
    id: 'con-maint-13',
    name: 'Ramu',
    designation: 'Maintenance Staff',
    department: 'Maintenance',
    phoneNumber: '7680908331',
    email: '',
    office: 'Maintenance Section'
  },
  {
    id: 'con-maint-14',
    name: 'Nehad',
    designation: 'Maintenance Staff',
    department: 'Maintenance',
    phoneNumber: '916054667',
    email: '',
    office: 'Maintenance Section'
  },
  {
    id: 'con-maint-15',
    name: 'Chary',
    designation: 'Maintenance Staff',
    department: 'Maintenance',
    phoneNumber: '9182206487',
    email: '',
    office: 'Maintenance Section'
  },

  // --- TRANSPORT & CAMPUS FLEET ---
  {
    id: 'con-trans-1',
    name: 'Safi',
    designation: 'Transport, Logistics & Stationery Desk',
    department: 'Transport Support',
    phoneNumber: '8341710048',
    email: '',
    office: 'Transport & Event Logistics Desk'
  },
  {
    id: 'con-drv-1',
    name: 'D. Mallesh',
    designation: 'Campus EV Shuttle Driver',
    department: 'Drivers',
    phoneNumber: '7702891252',
    email: '',
    office: 'Campus EV Shuttle'
  },
  {
    id: 'con-drv-2',
    name: 'Nagaraju',
    designation: 'Campus Fleet Driver (EV + Ertiga)',
    department: 'Drivers',
    phoneNumber: '7981362247',
    email: '',
    office: 'Campus Fleet'
  },
  {
    id: 'con-drv-3',
    name: 'Santosh',
    designation: 'Campus Fleet Driver (EV + Ertiga)',
    department: 'Drivers',
    phoneNumber: '6305775282',
    email: '',
    office: 'Campus Fleet'
  },
  {
    id: 'con-drv-4',
    name: 'Suresh',
    designation: 'Campus Fleet Driver (EV + Ciaz)',
    department: 'Drivers',
    phoneNumber: '7286942940',
    email: '',
    office: 'Campus Fleet'
  },
  {
    id: 'con-drv-5',
    name: 'Shiva',
    designation: 'Campus Fleet Driver (Ertiga + EV)',
    department: 'Drivers',
    phoneNumber: '8186003287',
    email: '',
    office: 'Campus Fleet'
  },
  {
    id: 'con-drv-6',
    name: 'Prashant',
    designation: 'Campus Fleet Driver (Muljet)',
    department: 'Drivers',
    phoneNumber: '9704479674',
    email: '',
    office: 'Campus Fleet'
  },

  // --- SPORTS & FITNESS ---
  {
    id: 'con-spt-1',
    name: 'Sunny',
    designation: 'Assistant Sports Officer',
    department: 'Medical Support',
    phoneNumber: '9834761568',
    email: '',
    office: 'Campus Sports Complex & Gymnasium'
  }
];

export const INITIAL_PORTALS: PortalLink[] = [
  {
    id: 'port-1',
    name: 'Student Portal (SVKM)',
    description: 'Attendance tracking, trimester marks, subject registrations & notices',
    url: APP_CONFIG.STUDENT_PORTAL_URL,
    category: 'Academic',
    iconName: 'GraduationCap'
  },
  {
    id: 'port-2',
    name: 'SAP ERP Portal',
    description: 'Fee payment, hostel allocation, bonafide certificates & transcripts',
    url: APP_CONFIG.SAP_PORTAL_URL,
    category: 'ERP',
    iconName: 'CreditCard'
  },
  {
    id: 'port-3',
    name: 'Hostel & Leave Portal',
    description: 'Out-pass requests, overnight leave approvals & warden sign-offs',
    url: APP_CONFIG.LEAVE_PORTAL_URL,
    category: 'Administration',
    iconName: 'DoorOpen'
  },
  {
    id: 'port-4',
    name: "SVKM's Digital Library & EBSCO",
    description: 'Access 50,000+ journals, Harvard Business Review cases, and JSTOR',
    url: APP_CONFIG.LIBRARY_PORTAL_URL,
    category: 'Resources',
    iconName: 'BookOpen'
  },
  {
    id: 'port-5',
    name: 'Superset Placement Portal',
    description: 'Summer internship opportunities, shortlist schedules & company JD briefs',
    url: 'https://app.joinsuperset.com',
    category: 'Administration',
    iconName: 'Briefcase'
  }
];

export const INITIAL_PLACEMENTS: PlacementCompany[] = [
  {
    id: 'place-mckinsey',
    companyName: 'McKinsey & Company',
    sector: 'Management Consulting',
    role: 'Summer Associate — Management Consulting',
    stipendOrCtc: '₹2,50,000 / month',
    location: 'Mumbai / Gurugram / Bengaluru',
    eligibility: 'All First Year MBA (Min 60% in Grad, No Backlogs)',
    driveDate: '2026-10-16',
    driveTime: '09:00 AM – 06:00 PM',
    driveVenue: 'Board Room 1 & Virtual Breakout Suites',
    driveScheduleNotes: 'Pre-Placement Talk (PPT) on Oct 14 at 5:00 PM. Round 1 Problem Solving Test, followed by 3 rounds of Partner Case Interviews.',
    formDeadlineDate: '2026-10-12',
    formDeadlineTime: '23:59',
    applicationLink: 'https://forms.gle/sample-mckinsey-sip-2026',
    jobDescriptionLink: 'https://drive.google.com/drive/folders/1asrzzUguT5RHTnheBWXrqlYVvhHs4C10',
    pptLink: 'https://drive.google.com/drive/folders/1asrzzUguT5RHTnheBWXrqlYVvhHs4C10',
    websiteLink: 'https://www.mckinsey.com/careers',
    spoc: {
      name: 'Rohan Verma',
      role: 'Senior PlaceCom Member',
      phone: '+91 98765 43210',
      email: 'rohan.placecom@nmims.edu',
      roomOrLocation: 'PlaceCom Secretariat, Ground Floor'
    },
    status: 'Applications Open',
    batchTarget: 'first_year',
    isImportant: true
  },
  {
    id: 'place-gs',
    companyName: 'Goldman Sachs',
    sector: 'Investment Banking & Global Markets',
    role: 'Summer Analyst — Investment Banking',
    stipendOrCtc: '₹2,00,000 / month',
    location: 'Mumbai / Bengaluru',
    eligibility: 'First Year MBA (Finance / General), CFA candidates preferred',
    driveDate: '2026-10-19',
    driveTime: '08:30 AM onwards',
    driveVenue: 'Auditorium 2 & Bloomberg Finance Lab',
    driveScheduleNotes: 'Online Numerical & Financial Valuation Assessment, followed by Technical Superday (3 Rounds with Managing Directors).',
    formDeadlineDate: '2026-10-14',
    formDeadlineTime: '18:00',
    applicationLink: 'https://forms.gle/sample-gs-sip-2026',
    jobDescriptionLink: 'https://drive.google.com/drive/folders/1asrzzUguT5RHTnheBWXrqlYVvhHs4C10',
    pptLink: 'https://drive.google.com/drive/folders/1asrzzUguT5RHTnheBWXrqlYVvhHs4C10',
    websiteLink: 'https://www.goldmansachs.com/careers',
    spoc: {
      name: 'Priya Kulkarni',
      role: 'Finance Placement SPOC',
      phone: '+91 98234 56789',
      email: 'priya.placecom@nmims.edu',
      roomOrLocation: 'Hostel 2, Room 304'
    },
    status: 'Applications Open',
    batchTarget: 'first_year',
    isImportant: true
  },
  {
    id: 'place-hul',
    companyName: 'Hindustan Unilever Limited (HUL)',
    sector: 'FMCG & Consumer Goods',
    role: 'UFLP Summer Intern — Sales & Marketing',
    stipendOrCtc: '₹1,75,000 / month',
    location: 'Mumbai (Head Office) / Pan-India',
    eligibility: 'All Divisions (Marketing & General Mgmt)',
    driveDate: '2026-10-22',
    driveTime: '10:00 AM onwards',
    driveVenue: 'Seminar Hall 1',
    driveScheduleNotes: 'Changemaker Challenge shortlisted candidates + Live Brand Case Simulation & Leadership Interaction.',
    formDeadlineDate: '2026-10-15',
    formDeadlineTime: '23:59',
    applicationLink: 'https://forms.gle/sample-hul-uflp-2026',
    jobDescriptionLink: 'https://drive.google.com/drive/folders/1asrzzUguT5RHTnheBWXrqlYVvhHs4C10',
    websiteLink: 'https://www.hul.co.in/careers',
    spoc: {
      name: 'Aditya Shenoy',
      role: 'FMCG Cluster SPOC',
      phone: '+91 97112 34567',
      email: 'aditya.placecom@nmims.edu',
      roomOrLocation: 'Hostel 1, Room 112'
    },
    status: 'Applications Open',
    batchTarget: 'first_year',
    isImportant: true
  },
  {
    id: 'place-msft',
    companyName: 'Microsoft',
    sector: 'Product & Tech',
    role: 'Product Management Summer Intern (Copilot & Cloud)',
    stipendOrCtc: '₹2,00,000 / month + Perks',
    location: 'Hyderabad / Bengaluru',
    eligibility: 'All First Year (Engineering / Tech background or product interest)',
    driveDate: '2026-10-26',
    driveTime: '09:30 AM onwards',
    driveVenue: 'Computer Lab 3 & MS Teams',
    driveScheduleNotes: 'Product teardown challenge submission by Oct 20, followed by 3 rounds of PM Loops (Execution, Strategy, Culture).',
    formDeadlineDate: '2026-10-18',
    formDeadlineTime: '20:00',
    applicationLink: 'https://forms.gle/sample-msft-pm-2026',
    jobDescriptionLink: 'https://drive.google.com/drive/folders/1asrzzUguT5RHTnheBWXrqlYVvhHs4C10',
    websiteLink: 'https://careers.microsoft.com',
    spoc: {
      name: 'Sneha Nair',
      role: 'Tech & PM Coordinator',
      phone: '+91 99887 76655',
      email: 'sneha.placecom@nmims.edu',
      roomOrLocation: 'Placement Cell, Desk 4'
    },
    status: 'Applications Open',
    batchTarget: 'first_year',
    isImportant: false
  },
  {
    id: 'place-tas',
    companyName: 'Tata Administrative Services (TAS)',
    sector: 'General Management & Conglomerate',
    role: 'Leadership Summer Trainee',
    stipendOrCtc: '₹1,80,000 / month',
    location: 'Mumbai / Multi-City Rotation',
    eligibility: 'First Year MBA (All Specializations, No Active Backlogs)',
    driveDate: '2026-10-29',
    driveTime: '09:00 AM – 05:00 PM',
    driveVenue: 'Executive Conference Suite',
    driveScheduleNotes: 'Group business simulation case study, behavioral assessment, and Chairman’s panel interview.',
    formDeadlineDate: '2026-10-20',
    formDeadlineTime: '23:59',
    applicationLink: 'https://forms.gle/sample-tas-2026',
    jobDescriptionLink: 'https://drive.google.com/drive/folders/1asrzzUguT5RHTnheBWXrqlYVvhHs4C10',
    websiteLink: 'https://www.tata.com/careers',
    spoc: {
      name: 'Vikramaditya Rao',
      role: 'Conglomerate SPOC',
      phone: '+91 94567 89012',
      email: 'vikram.placecom@nmims.edu',
      roomOrLocation: 'PlaceCom Secretariat, Room 102'
    },
    status: 'Drive Scheduled',
    batchTarget: 'first_year',
    isImportant: true
  },
  {
    id: 'place-bcg',
    companyName: 'Boston Consulting Group (BCG)',
    sector: 'Management Consulting',
    role: 'Summer Associate',
    stipendOrCtc: '₹2,40,000 / month',
    location: 'Mumbai / Gurugram / Bengaluru',
    eligibility: 'All Divisions (Trimester I GPA cutoff apply)',
    driveDate: '2026-11-03',
    driveTime: '10:00 AM onwards',
    driveVenue: 'Board Room 2',
    driveScheduleNotes: 'Case Interview Prep Workshop on Oct 25. Round 1 & Round 2 Decision Panels on Drive Day.',
    formDeadlineDate: '2026-10-24',
    formDeadlineTime: '23:59',
    applicationLink: 'https://forms.gle/sample-bcg-2026',
    jobDescriptionLink: 'https://drive.google.com/drive/folders/1asrzzUguT5RHTnheBWXrqlYVvhHs4C10',
    websiteLink: 'https://www.bcg.com/careers',
    spoc: {
      name: 'Rohan Verma',
      role: 'Senior PlaceCom Member',
      phone: '+91 98765 43210',
      email: 'rohan.placecom@nmims.edu',
      roomOrLocation: 'PlaceCom Secretariat, Ground Floor'
    },
    status: 'Drive Scheduled',
    batchTarget: 'first_year',
    isImportant: false
  }
];

import { OFFICIAL_NMIMS_ROSTER, OFFICIAL_NMIMS_EMAILS_RAW } from './officialNmimsRoster';
export { OFFICIAL_NMIMS_ROSTER, OFFICIAL_NMIMS_EMAILS_RAW };
export const INITIAL_AUTHORIZED_USERS = OFFICIAL_NMIMS_ROSTER;

