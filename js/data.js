/* data.js - seed data + localStorage persistence (demo data only) */
const KEY = 'nv_cms_v1';
const t0 = new Date().toISOString().slice(0, 10);
const SEED = {
  students: [
    {id:'S001',name:'Aarav Sharma',course:'BCA',sem:'3',email:'aarav@mail.com',phone:'9876500001',status:'Active',joined:'2025-07-10'},
    {id:'S002',name:'Priya Verma',course:'BBA',sem:'1',email:'priya@mail.com',phone:'9876500002',status:'Active',joined:'2025-07-12'},
    {id:'S003',name:'Rohan Singh',course:'BCA',sem:'5',email:'rohan@mail.com',phone:'9876500003',status:'Active',joined:'2024-07-08'},
    {id:'S004',name:'Neha Gupta',course:'B.Com',sem:'3',email:'neha@mail.com',phone:'9876500004',status:'Active',joined:'2025-07-15'},
    {id:'S005',name:'Karan Patel',course:'B.Sc',sem:'1',email:'karan@mail.com',phone:'9876500005',status:'Active',joined:'2025-08-01'},
    {id:'S006',name:'Sneha Yadav',course:'BBA',sem:'5',email:'sneha@mail.com',phone:'9876500006',status:'Inactive',joined:'2023-07-09'},
    {id:'S007',name:'Vikram Rao',course:'BCA',sem:'1',email:'vikram@mail.com',phone:'9876500007',status:'Active',joined:'2025-08-05'},
    {id:'S008',name:'Anjali Mishra',course:'B.Com',sem:'5',email:'anjali@mail.com',phone:'9876500008',status:'Active',joined:'2025-08-11'}],
  faculty: [
    {id:'F001',name:'Dr. Ramesh Tripathi',dept:'Computer Applications',subject:'Data Structures',email:'ramesh@nv.edu',phone:'9811100001',exp:'12 yrs'},
    {id:'F002',name:'Prof. Sunita Joshi',dept:'Management',subject:'Marketing',email:'sunita@nv.edu',phone:'9811100002',exp:'9 yrs'},
    {id:'F003',name:'Dr. Alok Pandey',dept:'Commerce',subject:'Accounting',email:'alok@nv.edu',phone:'9811100003',exp:'15 yrs'},
    {id:'F004',name:'Prof. Meena Kapoor',dept:'Science',subject:'Physics',email:'meena@nv.edu',phone:'9811100004',exp:'7 yrs'},
    {id:'F005',name:'Mr. Deepak Soni',dept:'Computer Applications',subject:'Web Technologies',email:'deepak@nv.edu',phone:'9811100005',exp:'5 yrs'}],
  courses: [
    {id:'C1',name:'BCA',full:'Bachelor of Computer Applications',dept:'Computer Applications',duration:'3 Years',subjects:'C Programming, DBMS, Web Technologies, Data Structures, Java'},
    {id:'C2',name:'BBA',full:'Bachelor of Business Administration',dept:'Management',duration:'3 Years',subjects:'Marketing, HR Management, Finance, Business Law, Economics'},
    {id:'C3',name:'B.Com',full:'Bachelor of Commerce',dept:'Commerce',duration:'3 Years',subjects:'Accounting, Taxation, Auditing, Banking, Statistics'},
    {id:'C4',name:'B.Sc',full:'Bachelor of Science',dept:'Science',duration:'3 Years',subjects:'Physics, Chemistry, Mathematics, Electronics'}],
  attendance: {[t0]:{S001:'P',S002:'P',S003:'A',S004:'P',S005:'P',S006:'A',S007:'P',S008:'P'},'2025-09-01':{S001:'P',S002:'A',S003:'P',S004:'P',S005:'P',S006:'A',S007:'P',S008:'P'}},
  exams: [
    {id:'E1',student:'Aarav Sharma',subject:'DBMS',marks:82,max:100},
    {id:'E2',student:'Priya Verma',subject:'Marketing',marks:74,max:100},
    {id:'E3',student:'Rohan Singh',subject:'Java',marks:35,max:100},
    {id:'E4',student:'Neha Gupta',subject:'Accounting',marks:91,max:100},
    {id:'E5',student:'Karan Patel',subject:'Physics',marks:58,max:100}],
  fees: [
    {id:'FE1',student:'Aarav Sharma',total:45000,paid:45000,history:[{d:'2025-07-12',a:45000}]},
    {id:'FE2',student:'Priya Verma',total:40000,paid:20000,history:[{d:'2025-07-14',a:20000}]},
    {id:'FE3',student:'Rohan Singh',total:45000,paid:0,history:[]},
    {id:'FE4',student:'Neha Gupta',total:35000,paid:35000,history:[{d:'2025-07-20',a:35000}]},
    {id:'FE5',student:'Karan Patel',total:38000,paid:10000,history:[{d:'2025-08-03',a:10000}]}],
  notices: [
    {id:'N1',title:'Mid-Semester Examination Schedule',type:'Exam',date:'2025-09-01',text:'Mid-semester exams begin from 15th September. Check the timetable on the notice board.'},
    {id:'N2',title:'Diwali Holidays',type:'Holiday',date:'2025-10-10',text:'The college will remain closed from 20th to 24th October.'},
    {id:'N3',title:'Annual Tech Fest',type:'Event',date:'2025-11-05',text:'Registrations are open for the annual tech fest. Contact the student council.'}],
  activities: [{t:'System initialised with demo data',d:new Date().toLocaleString()}]
};
const DB = {
  data: null,
  load() { try { this.data = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    if (!this.data) { this.data = JSON.parse(JSON.stringify(SEED)); this.save(); } return this.data; },
  save() { try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch (e) {} },
  reset() { localStorage.removeItem(KEY); location.reload(); }
};
DB.load();
