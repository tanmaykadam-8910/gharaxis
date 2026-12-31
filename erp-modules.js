import { app, auth, functions } from './firebase-init.js';
import { httpsCallable } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-functions.js';
import { getStorage, ref as storageRef, uploadBytes, getDownloadURL } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-storage.js';

const storage = getStorage(app);
const api = Object.fromEntries([
  'schoolListRecords','schoolCreateRecord','schoolUpdateRecord','schoolDeleteRecord',
  'schoolPromoteStudents','principalListTeachers','principalCreateTeacher','principalSetTeacherActive',
  'createFeePaymentOrder','verifySubscriptionPayment','schoolGetDashboardSummary'
].map(name => [name, httpsCallable(functions, name)]));
const $ = (id) => document.getElementById(id);
let account = null, selectedModule = null, selectedRecord = null, records = [];

const MODULES = [
  { group:'Admission & Student Lifecycle', icon:'fa-user-graduate', name:'Enquiry CRM', collection:'admissionInquiries', description:'Record admission enquiries, follow-up dates, source and status.', read:['principal','clerk'], write:['principal','clerk'], fields:[
    ['studentName','Student name','text',true],['parentName','Parent / guardian name','text',true],['phone','Mobile number','tel',true],['email','Email','email'],['classRequested','Class requested','text',true],['source','Enquiry source','select',false,['Website','Walk-in','Referral','Phone','Other']],['followUpAt','Next follow-up','date'],['smsConsent','SMS follow-up consent','select',false,['No','Yes']],['whatsappConsent','WhatsApp follow-up consent','select',false,['No','Yes']],['status','Status','select',true,['New','Contacted','Visit Scheduled','Admitted','Not Interested']],['notes','Notes','textarea'] ]},
  { group:'Admission & Student Lifecycle', icon:'fa-file-circle-check', name:'Online Admissions', collection:'admissions', description:'Applications, guardian information, documents and admission status.', read:['principal','clerk'], write:['principal','clerk'], fields:[
    ['applicationNo','Application number','text',true],['studentName','Student name','text',true],['dob','Date of birth','date',true],['gender','Gender','select',true,['Female','Male','Other']],['parentName','Parent / guardian','text',true],['phone','Guardian mobile','tel',true],['address','Address','textarea'],['classRequested','Applying for class','text',true],['previousSchool','Previous school','text'],['applicationFee','Application fee (₹)','number'],['followUpAt','Next follow-up','date'],['smsConsent','SMS follow-up consent','select',false,['No','Yes']],['whatsappConsent','WhatsApp follow-up consent','select',false,['No','Yes']],['documentUpload','Upload birth certificate / Aadhaar / photo','file'],['documentUrl','Document URL (auto-filled)','url'],['status','Application status','select',true,['Received','Under Review','Documents Pending','Approved','Rejected','Admitted']] ]},
  { group:'Admission & Student Lifecycle', icon:'fa-id-card', name:'Student Profiles', collection:'studentProfiles', description:'GR number, APAAR, UDISE+, class/division and student history.', read:['principal','clerk','teacher','student','parent'], write:['principal','clerk'], fields:[
    ['grNo','GR number','text',true],['apaarId','APAAR ID','text'],['udiseId','UDISE+ student ID','text'],['rfidUid','RFID card UID (optional)','text'],['routeId','Assigned bus route record ID','text'],['siblingDiscount','Sibling discount (₹)','number'],['rteExempt','RTE exemption (₹)','number'],['scholarship','Scholarship concession (₹)','number'],['studentUid','Student login UID','text'],['studentName','Student name','text',true],['dob','Date of birth','date'],['gender','Gender','select',false,['Female','Male','Other']],['classDiv','Class / Division','text',true],['rollNo','Roll number','text'],['parentName','Parent name','text'],['parentPhone','Parent mobile','tel'],['parentEmail','Parent Email (connect family account)','email'],['address','Address','textarea'],['admissionDate','Admission date','date'],['academicYear','Academic year','text'],['previousSchool','Previous school','text'],['status','Status','select',true,['Active','Promoted','Left','RTE','Alumni']] ]},
  { group:'Admission & Student Lifecycle', icon:'fa-certificate', name:'Certificates & ID Cards', collection:'certificates', description:'Create LC/TC, bonafide, character certificates and ID card records. Use Print to save as PDF.', read:['principal','clerk','teacher','student','parent'], write:['principal','clerk'], fields:[
    ['certificateType','Certificate type','select',true,['Leaving Certificate / TC','Bonafide','Character Certificate','Student ID Card']],['studentUid','Student UID','text'],['grNo','GR number','text',true],['studentName','Student name','text',true],['classDiv','Class / Division','text'],['issueDate','Issue date','date',true],['referenceNo','Certificate number','text'],['remarks','Remarks','textarea'] ]},
  { group:'Fee & Finance', icon:'fa-list-check', name:'Fee Structure', collection:'feeStructures', description:'Tuition, transport, lab, uniform, installment, RTE and sibling concessions.', read:['principal','accountant','student','parent'], write:['principal','accountant'], fields:[
    ['classDiv','Class / Division','text',true],['feeHead','Fee head','select',true,['Tuition','Transport','Lab','Uniform','Books','Activity','Other']],['amount','Amount (₹)','number',true],['installment','Installment','text'],['dueDate','Due date','date'],['lateFee','Flat late fee (₹)','number'],['lateFeePerDay','Late fee per overdue day (₹)','number'],['lateFeeCap','Maximum late fee (₹)','number'],['siblingDiscount','Sibling discount (₹)','number'],['rteExempt','RTE concession (₹)','number'],['scholarship','Scholarship (₹)','number'],['academicYear','Academic year','text'] ]},
  { group:'Fee & Finance', icon:'fa-file-invoice-dollar', name:'Fee Invoices', collection:'feeInvoices', description:'Student invoices, due balance, concessions and payment status. Parents/students can pay online.', read:['principal','accountant','student','parent'], write:['principal','accountant'], fields:[
    ['invoiceNo','Invoice number','text',true],['studentUid','Student UID','text',true],['studentName','Student name','text',true],['grNo','GR number','text'],['classDiv','Class / Division','text'],['feeHead','Fee head','text'],['amount','Total amount (₹)','number',true],['paidAmount','Paid amount (₹)','number'],['dueAmount','Balance due (₹)','number'],['dueDate','Due date','date'],['discount','Discount (₹)','number'],['lateFee','Late fee (₹)','number'],['lateFeePerDay','Late fee per overdue day (₹)','number'],['lateFeeCap','Late fee cap (₹)','number'],['baseAmount','Base amount (₹)','number'],['academicYear','Academic year','text'],['installment','Installment','text'],['status','Status','select',true,['Unpaid','Part Paid','Paid','Overdue']] ]},
  { group:'Fee & Finance', icon:'fa-receipt', name:'Fee Payments & Receipts', collection:'feePayments', description:'Verified fee payments and receipt references; Razorpay payments are added by the server.', read:['principal','accountant','student','parent'], write:['principal','accountant'], fields:[
    ['invoiceId','Invoice ID','text',true],['studentUid','Student UID','text',true],['studentName','Student name','text'],['amount','Amount (₹)','number',true],['paymentMode','Mode','select',true,['Cash','Cheque','UPI','Net Banking','Card','Razorpay']],['txnReference','Transaction / cheque reference','text'],['receiptNo','Receipt number','text'],['paidAt','Payment date','date'],['status','Status','select',true,['Received','Captured','Pending','Reversed']] ]},
  { group:'Fee & Finance', icon:'fa-wallet', name:'Expenses & Tally Export', collection:'expenses', description:'Record daily expenses, cash/cheque and export accounts data to CSV for Tally import mapping.', read:['principal','accountant'], write:['principal','accountant'], fields:[
    ['date','Expense date','date',true],['category','Expense category','select',true,['Salary','Electricity','Maintenance','Transport','Stationery','Purchase','Other']],['description','Description','textarea',true],['amount','Amount (₹)','number',true],['paymentMode','Payment mode','select',true,['Cash','Cheque','Bank Transfer','UPI']],['paidTo','Paid to','text'],['referenceNo','Voucher / cheque number','text'] ]},
  { group:'Attendance', icon:'fa-calendar-check', name:'Student & Staff Attendance', collection:'attendance', description:'Mark daily present/absent/leave records by class and date.', read:['principal','teacher','student','parent'], write:['principal','teacher'], fields:[
    ['date','Date','date',true],['personType','Person type','select',true,['Student','Teacher']],['studentUid','Student / staff UID','text',true],['personName','Name','text',true],['classDiv','Class / Division','text'],['status','Attendance','select',true,['Present','Absent','Late','Half Day','Leave']],['reason','Reason','text'],['markedBy','Marked by','text'] ]},
  { group:'Examination & Results', icon:'fa-calendar-days', name:'Exam Schedule', collection:'examSchedules', description:'Unit test, term and annual exam schedules.', read:['principal','teacher','student','parent'], write:['principal','teacher'], fields:[
    ['examName','Exam name','text',true],['classDiv','Class / Division','text',true],['subject','Subject','text',true],['examDate','Exam date','date',true],['startTime','Start time','time'],['duration','Duration (minutes)','number'],['maxMarks','Maximum marks','number'],['room','Room','text'] ]},
  { group:'Examination & Results', icon:'fa-ticket', name:'Hall Tickets', collection:'hallTickets', description:'Exam hall ticket and seating information.', read:['principal','teacher','student','parent'], write:['principal','teacher'], fields:[
    ['examName','Exam name','text',true],['studentUid','Student UID','text',true],['studentName','Student name','text',true],['grNo','GR number','text'],['classDiv','Class / Division','text'],['seatNo','Seat number','text'],['examCenter','Exam centre','text'],['instructions','Instructions','textarea'] ]},
  { group:'Examination & Results', icon:'fa-marker', name:'Exam Marks', collection:'examMarks', description:'Subject-wise teacher mark entry.', read:['principal','teacher','student','parent'], write:['principal','teacher'], fields:[
    ['examName','Exam name','text',true],['studentUid','Student UID','text',true],['studentName','Student name','text',true],['classDiv','Class / Division','text'],['subject','Subject','text',true],['maxMarks','Maximum marks','number',true],['marks','Marks obtained','number',true],['remarks','Teacher remarks','text'] ]},
  { group:'Examination & Results', icon:'fa-chart-column', name:'Report Cards', collection:'reportCards', description:'Term marks, percentage, grade and teacher remarks. Print to PDF.', read:['principal','teacher','student','parent'], write:['principal','teacher'], fields:[
    ['term','Term / Exam','text',true],['studentUid','Student UID','text',true],['studentName','Student name','text',true],['classDiv','Class / Division','text'],['totalMarks','Total marks','number'],['marksObtained','Marks obtained','number'],['percentage','Percentage','number'],['grade','Grade','text'],['remarks','Remarks','textarea'],['academicYear','Academic year','text'] ]},
  { group:'Academics & LMS', icon:'fa-table-cells', name:'Timetable & Proxy', collection:'timetables', description:'Class timetable, teacher assignments and substitute/proxy teacher records.', read:['principal','teacher','student','parent'], write:['principal','teacher'], fields:[
    ['classDiv','Class / Division','text',true],['day','Day','select',true,['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']],['period','Period number','number',true],['startTime','Start time','time',true],['endTime','End time','time',true],['subject','Subject','text',true],['teacherUid','Teacher UID','text'],['teacherName','Teacher name','text',true],['proxyTeacher','Proxy teacher','text'],['room','Room','text'] ]},
  { group:'Academics & LMS', icon:'fa-book-open', name:'Homework & Syllabus', collection:'homework', description:'Homework, notes, PDF attachments, video links and due dates.', read:['principal','teacher','student','parent'], write:['principal','teacher'], fields:[
    ['classDiv','Class / Division','text',true],['subject','Subject','text',true],['title','Homework / topic title','text',true],['description','Instructions / syllabus','textarea'],['assignedDate','Assigned date','date'],['dueDate','Due date','date'],['attachmentUpload','Upload PDF / image','file'],['attachmentUrl','Attachment URL','url'],['videoUrl','YouTube video URL','url'],['teacherName','Teacher name','text'] ]},
  { group:'Academics & LMS', icon:'fa-circle-question', name:'Online Quiz / MCQ', collection:'quizzes', description:'Create MCQ questions and publish class quizzes.', read:['principal','teacher','student','parent'], write:['principal','teacher'], fields:[
    ['classDiv','Class / Division','text',true],['quizGroup','Quiz group / unique title','text',true],['timeLimitMinutes','Time limit (minutes)','number',true],['title','Quiz title','text',true],['subject','Subject','text',true],['question','Question','textarea',true],['optionA','Option A','text',true],['optionB','Option B','text',true],['optionC','Option C','text'],['optionD','Option D','text'],['correctOption','Correct option','select',true,['A','B','C','D']],['maxMarks','Marks','number'],['dueDate','Due date','date'] ]},
  { group:'Communication', icon:'fa-bullhorn', name:'Notices & Emergency Alerts', collection:'notices', description:'Publish school-wide, class-wise or role-specific notices.', read:['principal','teacher','student','parent','accountant','clerk','librarian','driver'], write:['principal','teacher'], fields:[
    ['title','Notice title','text',true],['body','Notice message','textarea',true],['targetAudience','Target audience','select',true,['All','Parents','Students','Teachers','Staff']],['targetClass','Target class','text'],['priority','Priority','select',false,['Normal','Important','Emergency']],['publishDate','Publish date','date'],['status','Status','select',true,['Draft','Published']] ]},
  { group:'Communication', icon:'fa-comments', name:'Parent Messages / Communication', collection:'parentMessages', description:'Parent-teacher messages. Parents can create messages for their linked school account.', read:['principal','teacher','parent'], write:['principal','teacher','parent'], fields:[
    ['subject','Subject','text',true],['body','Message','textarea',true],['recipientUid','Recipient UID','text'],['studentUid','Linked student UID','text'],['status','Status','select',false,['Open','Replied','Closed']] ]},
  { group:'Transport', icon:'fa-bus', name:'Bus Routes & Stops', collection:'busRoutes', description:'Bus, route, stops, driver and helper information.', read:['principal','driver','student','parent'], write:['principal'], fields:[
    ['routeName','Route name','text',true],['busNumber','Bus number','text',true],['stops','Stops (display list)','textarea'],['stopsJson','Stop GPS JSON [{id,name,latitude,longitude}]','textarea'],['driverUid','Assigned driver UID','text',true],['driverName','Driver name','text'],['driverPhone','Driver mobile','tel'],['helperName','Helper / cleaner','text'],['pickupTime','Pickup time','time'],['dropTime','Drop time','time'] ]},
  { group:'Transport', icon:'fa-location-dot', name:'Bus GPS Locations', collection:'busLocations', description:'Drivers can capture the current device GPS coordinates. Live background tracking needs a deployed driver app and consent.', read:['principal','driver','student','parent'], write:['principal','driver'], fields:[
    ['busNumber','Bus number','text',true],['latitude','Latitude','number',true],['longitude','Longitude','number',true],['recordedAt','Recorded at','datetime-local'],['nearStop','Nearest stop','text'],['notes','Notes','text'] ]},
  { group:'HR & Payroll', icon:'fa-people-group', name:'Staff & HR', collection:'staff', description:'Employee profiles, roles, contact details and salary setup.', read:['principal','accountant'], write:['principal'], fields:[
    ['employeeId','Employee ID','text',true],['name','Employee name','text',true],['role','Designation','text',true],['phone','Mobile number','tel'],['email','Email','email'],['qualification','Qualification','text'],['joinDate','Joining date','date'],['basicSalary','Basic salary (₹)','number'],['allowances','Monthly allowances (₹)','number'],['fixedDeductions','Monthly fixed deductions (₹)','number'],['active','Active','select',false,['Yes','No']] ]},
  { group:'HR & Payroll', icon:'fa-money-check-dollar', name:'Payroll & Salary Slips', collection:'payroll', description:'Monthly salary, allowances, deductions and salary-slip print.', read:['principal','accountant','teacher'], write:['principal','accountant'], fields:[
    ['employeeUid','Employee UID','text'],['employeeName','Employee name','text',true],['month','Salary month','month',true],['basic','Basic (₹)','number',true],['allowances','Allowances (₹)','number'],['deductions','Deductions (₹)','number'],['netPay','Net pay (₹)','number',true],['paidAt','Payment date','date'],['status','Status','select',false,['Pending','Paid']] ]},
  { group:'HR & Payroll', icon:'fa-calendar-minus', name:'Leave Management', collection:'leaveRequests', description:'Staff/student leave requests and Principal approval status.', read:['principal','teacher','student','parent'], write:['principal','teacher','student','parent'], fields:[
    ['requesterUid','Requester UID','text'],['requesterName','Requester name','text',true],['leaveType','Leave type','select',true,['CL','SL','EL','LWP','Student Leave','Other']],['fromDate','From date','date',true],['toDate','To date','date',true],['reason','Reason','textarea',true],['status','Approval status','select',true,['Pending','Approved','Rejected']],['approvedBy','Approved by','text'] ]},
  { group:'Library & Inventory', icon:'fa-book', name:'Library Books', collection:'libraryBooks', description:'Book catalogue, barcode, copies and availability.', read:['principal','librarian','clerk','teacher','student'], write:['principal','librarian','clerk'], fields:[
    ['title','Book title','text',true],['author','Author','text'],['isbn','ISBN','text'],['barcode','Barcode','text'],['category','Category','text'],['copies','Total copies','number'],['availableCopies','Available copies','number'],['shelf','Shelf / rack','text'] ]},
  { group:'Library & Inventory', icon:'fa-arrow-right-arrow-left', name:'Library Issue / Return', collection:'libraryLoans', description:'Book issue, due date, return and fine record.', read:['principal','librarian','clerk','teacher','student'], write:['principal','librarian','clerk'], fields:[
    ['bookId','Book ID','text',true],['bookTitle','Book title','text',true],['borrowerUid','Borrower UID','text',true],['borrowerName','Borrower name','text',true],['issuedAt','Issue date','date',true],['dueDate','Due date','date',true],['returnedAt','Return date','date'],['fine','Fine (₹)','number'],['status','Status','select',false,['Issued','Returned','Overdue']] ]},
  { group:'Library & Inventory', icon:'fa-boxes-stacked', name:'Store & Inventory', collection:'inventoryItems', description:'Uniforms, books, stationery and lab item stock.', read:['principal','clerk','librarian'], write:['principal','clerk','librarian'], fields:[
    ['itemName','Item name','text',true],['category','Category','text',true],['quantity','Quantity','number',true],['unit','Unit','text'],['reorderLevel','Reorder level','number'],['supplier','Supplier','text'],['purchaseDate','Purchase date','date'],['cost','Unit cost (₹)','number'] ]},
  { group:'Security & Administration', icon:'fa-id-badge', name:'Visitor Register & Gate Pass', collection:'visitors', description:'Visitor contact, purpose, check-in and check-out record.', read:['principal','clerk'], write:['principal','clerk'], fields:[
    ['visitorName','Visitor name','text',true],['phone','Mobile number','tel',true],['purpose','Purpose','text',true],['personToMeet','Person to meet','text'],['checkIn','Check-in','datetime-local'],['checkOut','Check-out','datetime-local'],['photoUrl','Visitor photo URL','url'],['passNo','Gate pass number','text'] ]},
  { group:'School Website', icon:'fa-globe', name:'Website Pages & Notices', collection:'websitePages', description:'Publish public school pages and website content.', read:['principal','clerk'], write:['principal','clerk'], fields:[
    ['title','Page title','text',true],['slug','Page URL slug','text',true],['body','Page content','textarea',true],['published','Published','select',true,['true','false']],['sortOrder','Display order','number'] ]},
  { group:'School Website', icon:'fa-images', name:'Photo Gallery', collection:'galleryItems', description:'Add website gallery image links and descriptions.', read:['principal','clerk'], write:['principal','clerk'], fields:[
    ['title','Photo title','text',true],['imageUrl','Image URL','url',true],['description','Description','textarea'],['album','Album','text'],['published','Published','select',false,['true','false']] ]},
  { group:'School Website', icon:'fa-briefcase', name:'Careers / Job Openings', collection:'jobOpenings', description:'Publish teacher recruitment and career opportunities.', read:['principal','clerk'], write:['principal','clerk'], fields:[
    ['title','Job title','text',true],['description','Description','textarea',true],['lastDate','Last date to apply','date'],['contactEmail','Contact email','email'],['status','Status','select',true,['Draft','Published','Closed']] ]},
  { group:'Security & Administration', icon:'fa-scale-balanced', name:'School Rules & Regulations', collection:'schoolRules', description:'Maintain published school rules for students and parents.', read:['principal','clerk','teacher','student','parent'], write:['principal','clerk'], fields:[
    ['title','Rule title','text',true],['category','Category','select',true,['Attendance','Uniform','Discipline','Safety','Transport','Fees','Examination','General']],['description','Rule / policy details','textarea',true],['appliesTo','Applies to','select',true,['All','Students','Parents','Teachers','Staff']],['effectiveFrom','Effective from','date'],['published','Publish on website','select',true,['true','false']] ]}
];

function notify(message, bad=false) {
  const box=$('erpModuleNotice'); if(!box) return;
  box.textContent=message; box.classList.remove('hidden');
  box.className='text-xs p-3 rounded-lg border '+(bad?'bg-rose-50 border-rose-200 text-rose-800':'bg-emerald-50 border-emerald-200 text-emerald-800');
}
function canRead(module){ return !!account && module.read.includes(account.role); }
function canWrite(module){ return !!account && module.write.includes(account.role); }
function create(tag, cls, text){ const node=document.createElement(tag); if(cls) node.className=cls; if(text!==undefined) node.textContent=String(text); return node; }
function renderCards(){
  const root=$('erpModuleCards'); if(!root) return; root.replaceChildren();
  const available=MODULES.filter(canRead);
  const groups=[...new Set(available.map(m=>m.group))];
  for(const group of groups){
    const title=create('h3','sm:col-span-2 lg:col-span-3 text-xs uppercase tracking-wider font-bold text-slate-500 mt-2',group); root.append(title);
    for(const m of available.filter(x=>x.group===group)){
      const b=create('button','text-left bg-white border rounded-xl p-4 hover:border-indigo-400 hover:shadow-sm transition'); b.type='button';
      const top=create('div','flex items-center justify-between gap-2'); const icon=create('span','text-indigo-600 text-xl'); const i=create('i','fa-solid '+m.icon); icon.append(i); top.append(icon,create('span','text-[10px] rounded-full px-2 py-1 '+(canWrite(m)?'bg-emerald-50 text-emerald-700':'bg-slate-100 text-slate-600'),canWrite(m)?'Manage':'View'));
      b.append(top,create('div','font-bold text-sm mt-2',m.name),create('p','text-[11px] text-slate-500 mt-1 leading-4',m.description)); b.addEventListener('click',()=>openModule(m.collection)); root.append(b);
    }
  }
  if(!available.length) root.append(create('p','text-xs text-slate-500','No modules are assigned to this account role.'));
}
function fieldElement(field, value=''){
  const [key,label,type='text',required=false,options=[]]=field;
  const wrap=create('label','block text-xs font-semibold text-slate-600'); wrap.append(create('span','block mb-1',label+(required?' *':'')));
  let input;
  if(type==='textarea'){ input=create('textarea','min-h-20'); input.rows=3; }
  else if(type==='select'){ input=create('select'); input.append(new Option('Select...', '')); for(const opt of options) input.append(new Option(opt,opt)); }
  else { input=create('input'); input.type=type==='file'?'file':type; if(type==='file') input.accept='image/*,application/pdf'; if(type==='number') input.step='any'; }
  input.name=key; input.id='erpField_'+key; if(required) input.required=true;
  if(type!=='file' && value!==undefined && value!==null) input.value=(key==='active' && typeof value==='boolean')?(value?'Yes':'No'):String(value);
  wrap.append(input); return wrap;
}
function renderForm(module, record=null){
  const form=$('erpRecordForm'), fields=$('erpDynamicFields'); fields.replaceChildren(); selectedRecord=record;
  if(!canWrite(module)){ form.classList.add('hidden'); return; }
  form.classList.remove('hidden'); $('erpFormTitle').textContent=record?'Edit record':'Add '+module.name+' record'; $('erpEditingId').value=record?.id||'';
  module.fields.forEach(f=>fields.append(fieldElement(f,record?.[f[0]]??'')));
}
function visibleValue(v){ if(v===undefined||v===null||v==='') return '—'; if(typeof v==='object') return JSON.stringify(v); return String(v).slice(0,180); }
function cardForRecord(module, row){
  const card=create('article','bg-white border rounded-xl p-3');
  const titleField=module.fields.find(f=>['title','studentName','name','employeeName','itemName','bookTitle','visitorName','routeName','invoiceNo','applicationNo','grNo','question','subject','examName','certificateType'].includes(f[0]));
  card.append(create('div','font-bold text-sm',visibleValue(row[titleField?.[0]||module.fields[0]?.[0]]||row.id)));
  const info=create('div','grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-3 gap-y-1 text-[11px] text-slate-600 mt-2');
  const skip=new Set(['id','createdAt','updatedAt','createdByUid','createdByRole','updatedByUid','processedOrderIds','documentUpload','attachmentUpload']);
  module.fields.filter(f=>!skip.has(f[0])).slice(0,6).forEach(f=>{ const val=row[f[0]]; if(val!==undefined && val!=='' && val!==null) { const line=create('div'); line.append(create('span','font-semibold',f[1]+': '),document.createTextNode(visibleValue(val))); info.append(line); }});
  card.append(info);
  if (row.id) card.append(create('p','text-[10px] text-slate-400 mt-2',`Record ID: ${row.id}`));
  const actions=create('div','flex flex-wrap gap-2 mt-3');
  if(canWrite(module)){
    const edit=create('button','text-xs px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 font-semibold','Edit'); edit.type='button'; edit.addEventListener('click',()=>renderForm(module,row)); actions.append(edit);
    if(['principal','accountant','clerk','librarian'].includes(account.role)) { const del=create('button','text-xs px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 font-semibold','Delete'); del.type='button'; del.addEventListener('click',()=>deleteRecord(module,row)); actions.append(del); }
  }
  if(['certificates','hallTickets','reportCards','feePayments','payroll'].includes(module.collection)){ const print=create('button','text-xs px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 font-semibold','Print / PDF'); print.type='button'; print.addEventListener('click',()=>printRecord(module,row)); actions.append(print); }
  if(module.collection==='feeInvoices' && ['student','parent'].includes(account.role) && Number(row.dueAmount ?? (Number(row.amount)-Number(row.paidAmount||0)))>0){ const pay=create('button','text-xs px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold','Pay Now'); pay.type='button'; pay.addEventListener('click',()=>payInvoice(row)); actions.append(pay); }
  if(module.collection==='admissions' && row.documentPath && ['principal','clerk'].includes(account.role)){
    const doc=create('button','text-xs px-3 py-1.5 rounded-lg bg-sky-50 text-sky-700 font-semibold','Open private document'); doc.type='button'; doc.addEventListener('click',async()=>{const win=window.open('about:blank','_blank');try{const r=await httpsCallable(functions,'getAdmissionDocumentUrl')({applicationId:row.id});if(win)win.location=r.data.url;else notify('Allow pop-ups to open the secure document.',true);}catch(e){win?.close();notify(e.message||'Document access failed.',true);}}); actions.append(doc);
  }
  if(actions.childNodes.length) card.append(actions);
  return card;
}
async function loadRecords(){
  if(!selectedModule) return; const module=MODULES.find(m=>m.collection===selectedModule); if(!module) return;
  $('erpRecordsList').replaceChildren(create('p','text-xs text-slate-500','Loading records...'));
  try{
    const result=await api.schoolListRecords({collection:module.collection}); records=result.data.records||[];
    renderRecords();
    if(result.data.limited) notify('Showing the latest 200 records. Refine the module or ask the administrator for an export.');
  }catch(error){ records=[]; $('erpRecordsList').replaceChildren(); notify(error.message||'Could not load records.',true); }
}
function renderRecords(){
  const module=MODULES.find(m=>m.collection===selectedModule), list=$('erpRecordsList'); list.replaceChildren();
  const q=String($('erpSearch')?.value||'').toLowerCase();
  const filtered=records.filter(r=>JSON.stringify(r).toLowerCase().includes(q));
  if(!filtered.length){ list.append(create('p','text-xs text-slate-500 p-3 border rounded-lg','No records found. Add a record when you have permission.')); return; }
  filtered.slice().reverse().forEach(row=>list.append(cardForRecord(module,row)));
}
async function openModule(collection){
  const module=MODULES.find(m=>m.collection===collection); if(!module || !canRead(module)) return;
  selectedModule=collection; $('erpModuleCards').classList.add('hidden'); $('erpModuleWorkspace').classList.remove('hidden');
  $('erpModuleTitle').textContent=module.name; $('erpModuleDescription').textContent=module.description; $('erpModuleNotice').classList.add('hidden'); $('erpSearch').value='';
  renderForm(module); renderSpecialActions(module); await loadRecords();
}
function renderSpecialActions(module){
  const box=$('erpSpecialActions'); box.replaceChildren(); box.classList.add('hidden');
  if(module.collection==='studentProfiles' && account.role==='principal'){
    box.classList.remove('hidden'); box.className='p-4 rounded-xl border bg-amber-50 space-y-2'; box.append(create('div','font-bold text-sm','One-click Student Promotion'));
    const row=create('div','grid grid-cols-1 sm:grid-cols-3 gap-2');
    const from=create('input'); from.id='promoteFrom'; from.placeholder='From class (e.g. 5-A)'; const to=create('input'); to.id='promoteTo'; to.placeholder='To class (e.g. 6-A)'; const year=create('input'); year.id='promoteYear'; year.placeholder='Academic year (e.g. 2027-28)'; row.append(from,to,year); box.append(row);
    const btn=create('button','bg-amber-600 text-white px-4 py-2 rounded-lg text-xs font-semibold','Promote all active students'); btn.type='button'; btn.addEventListener('click',async()=>{ if(!from.value.trim()||!to.value.trim()||!year.value.trim()) return notify('Enter source class, target class and academic year.',true); if(!confirm(`Promote ${from.value} to ${to.value}? This changes all matching active student profile records.`)) return; try{ const r=await httpsCallable(functions,'schoolPromoteStudents')({fromClassDiv:from.value.trim(),toClassDiv:to.value.trim(),academicYear:year.value.trim()}); notify(`${r.data.promoted} student profile(s) promoted.`); await loadRecords(); }catch(e){notify(e.message,true);} }); box.append(btn);
  }
  if(module.collection==='expenses' && ['principal','accountant'].includes(account.role)){
    box.classList.remove('hidden'); box.className='p-3 rounded-xl border bg-sky-50 space-y-2'; const b=create('button','bg-sky-700 text-white px-4 py-2 rounded-lg text-xs font-semibold','Export expenses CSV (Tally mapping)'); b.type='button'; b.addEventListener('click',()=>downloadCsv(records,'school-axis-expenses.csv')); const x=create('button','bg-slate-700 text-white px-4 py-2 rounded-lg text-xs font-semibold','Export Tally XML draft'); x.type='button'; x.addEventListener('click',()=>downloadTallyXml(records,'expenses')); box.append(b,x,create('p','text-[11px] text-slate-600','CSV and draft XML exports are provided. Validate ledger mapping in a Tally test company before production.'));
  }
  if(module.collection==='feePayments' && ['principal','accountant'].includes(account.role)){
    box.classList.remove('hidden'); box.className='p-3 rounded-xl border bg-sky-50 space-y-2'; const b=create('button','bg-sky-700 text-white px-4 py-2 rounded-lg text-xs font-semibold','Export fee payments CSV'); b.type='button'; b.addEventListener('click',()=>downloadCsv(records,'school-axis-fee-payments.csv')); const x=create('button','bg-slate-700 text-white px-4 py-2 rounded-lg text-xs font-semibold','Export Tally XML draft'); x.type='button'; x.addEventListener('click',()=>downloadTallyXml(records,'fees')); box.append(b,x);
  }
  if(['libraryBooks','libraryLoans'].includes(module.collection) && ['principal','librarian','clerk'].includes(account.role)){
    box.classList.remove('hidden'); box.className='p-3 rounded-xl border bg-amber-50 space-y-2';
    const b=create('button','bg-amber-600 text-white px-4 py-2 rounded-lg text-xs font-semibold','Scan barcode / ISBN'); b.type='button'; b.addEventListener('click',()=>scanBarcodeIntoField(module.collection==='libraryBooks'?'erpField_barcode':'erpField_bookId')); box.append(b,create('p','text-[11px] text-slate-600','Use the device camera where BarcodeDetector is supported, or a USB/Bluetooth scanner.'));
  }
  if(module.collection==='busLocations' && account.role==='driver'){
    box.classList.remove('hidden'); box.className='p-3 rounded-xl border bg-sky-50 space-y-2'; const b=create('button','bg-sky-700 text-white px-4 py-2 rounded-lg text-xs font-semibold','Capture current GPS coordinates'); b.type='button'; b.addEventListener('click',captureGps); box.append(b,create('p','text-[11px] text-slate-600','Browser location permission is required. Keep this screen open while sharing a trip update.'));
  }
}
function downloadCsv(rows, filename){
  if(!rows.length) return notify('No records to export.',true);
  const keys=[...new Set(rows.flatMap(r=>Object.keys(r)))].filter(k=>!/(password|secret|token|otp)/i.test(k));
  const quote=v=>`"${String(v??'').replace(/"/g,'""')}"`;
  const csv=[keys.map(quote).join(','),...rows.map(r=>keys.map(k=>quote(typeof r[k]==='object'?JSON.stringify(r[k]):r[k])).join(','))].join('\r\n');
  const blob=new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}), url=URL.createObjectURL(blob); const a=create('a'); a.href=url; a.download=filename; a.click(); URL.revokeObjectURL(url);
}
function xmlEscape(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));}
function downloadTallyXml(rows, kind){
  if(!rows.length) return notify('No records available for Tally export.',true);
  const vouchers=rows.map((r,i)=>{
    const date=String(r.date||r.paidAt||new Date().toISOString().slice(0,10)).replace(/-/g,'');
    const amount=Math.max(0,Number(r.amount)||0).toFixed(2);
    const party=xmlEscape(r.paidTo||r.category||r.studentName||'School Axis Counterparty');
    const ledger=kind==='fees'?'School Fee Income':'School Expense';
    const narration=xmlEscape(r.description||r.receiptNo||r.invoiceNo||`${kind} entry ${i+1}`);
    return `<VOUCHER VCHTYPE="${kind==='fees'?'Receipt':'Payment'}" ACTION="Create"><DATE>${date}</DATE><VOUCHERTYPENAME>${kind==='fees'?'Receipt':'Payment'}</VOUCHERTYPENAME><NARRATION>${narration}</NARRATION><PARTYLEDGERNAME>${party}</PARTYLEDGERNAME><ALLLEDGERENTRIES.LIST><LEDGERNAME>${xmlEscape(ledger)}</LEDGERNAME><ISDEEMEDPOSITIVE>${kind==='fees'?'No':'Yes'}</ISDEEMEDPOSITIVE><AMOUNT>${kind==='fees'?amount:'-'+amount}</AMOUNT></ALLLEDGERENTRIES.LIST></VOUCHER>`;
  }).join('');
  const xml=`<?xml version="1.0" encoding="UTF-8"?><ENVELOPE><HEADER><TALLYREQUEST>Import Data</TALLYREQUEST></HEADER><BODY><IMPORTDATA><REQUESTDESC><REPORTNAME>Vouchers</REPORTNAME><STATICVARIABLES><SVCURRENTCOMPANY>YOUR TALLY COMPANY NAME</SVCURRENTCOMPANY></STATICVARIABLES></REQUESTDESC><REQUESTDATA>${vouchers}</REQUESTDATA></IMPORTDATA></BODY></ENVELOPE>`;
  const blob=new Blob([xml],{type:'application/xml;charset=utf-8'}), url=URL.createObjectURL(blob), a=create('a'); a.href=url; a.download=`school-axis-${kind}-tally.xml`; a.click(); URL.revokeObjectURL(url);
  notify('Tally XML draft exported. Replace the company name and test-import into a Tally test company; verify ledger mapping before live posting.');
}
async function scanBarcodeIntoField(fieldId){
  const field=$(fieldId); if(!field) return;
  if(!('BarcodeDetector' in window)){ field.focus(); return notify('Camera barcode detection is not supported here. Connect a USB/Bluetooth scanner; it types into this field.'); }
  if(!navigator.mediaDevices?.getUserMedia) return notify('Camera access is unavailable. Use a hardware barcode scanner.',true);
  let stream, video, stopScan=false;
  try{
    const detector=new BarcodeDetector({formats:['ean_13','ean_8','upc_a','upc_e','code_128','code_39','qr_code']});
    stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}}});
    video=document.createElement('video'); video.playsInline=true; video.muted=true; video.srcObject=stream; await video.play();
    const overlay=create('div','fixed inset-0 z-[9999] bg-black/90 p-4 grid place-items-center');
    const wrap=create('div','w-full max-w-lg space-y-3 text-white'); const close=create('button','bg-rose-600 px-4 py-2 rounded-lg','Close scanner'); close.type='button';
    video.className='w-full rounded-xl'; wrap.append(create('p','font-bold','Point the camera at the barcode'),video,close); overlay.append(wrap); document.body.append(overlay);
    close.onclick=()=>{stopScan=true;overlay.remove();stream.getTracks().forEach(t=>t.stop());};
    const scan=async()=>{if(stopScan)return;try{const codes=await detector.detect(video);if(codes.length){field.value=codes[0].rawValue;stopScan=true;overlay.remove();stream.getTracks().forEach(t=>t.stop());notify('Barcode captured. Save the record to keep it.');return;}}catch(_){}requestAnimationFrame(scan);};scan();
  }catch(e){stream?.getTracks().forEach(t=>t.stop());notify(e.message||'Camera scanner could not start.',true);}
}

function captureGps(){
  if(!navigator.geolocation) return notify('Geolocation is not supported by this device.',true);
  navigator.geolocation.getCurrentPosition(pos=>{ const lat=$('erpField_latitude'), lng=$('erpField_longitude'), at=$('erpField_recordedAt'); if(lat)lat.value=pos.coords.latitude.toFixed(6); if(lng)lng.value=pos.coords.longitude.toFixed(6); if(at)at.value=new Date().toISOString().slice(0,16); notify('GPS coordinates captured. Save this record to share the location.'); },err=>notify(err.message||'Location access was denied.',true),{enableHighAccuracy:true,timeout:12000,maximumAge:5000});
}
async function uploadFile(module, file){
  if(!file) return '';
  if(file.size>10*1024*1024) throw new Error('File must be smaller than 10 MB.');
  if(!(file.type.startsWith('image/')||file.type==='application/pdf')) throw new Error('Only images and PDF files are allowed.');
  const uid=auth.currentUser?.uid; if(!uid) throw new Error('Please sign in again before uploading.');
  const area=['admissions'].includes(module.collection)?'admissions':(['websitePages','galleryItems'].includes(module.collection)?'website':'teaching');
  const path=`schools/${account.schoolId}/${area}/${uid}/${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g,'_')}`;
  const snapshot=await uploadBytes(storageRef(storage,path),file,{contentType:file.type}); return await getDownloadURL(snapshot.ref);
}
async function saveRecord(event){
  event.preventDefault(); const module=MODULES.find(m=>m.collection===selectedModule); if(!module||!canWrite(module)) return;
  const form=$('erpRecordForm'), data={};
  for(const f of module.fields){ const [key,,type]=f; const node=$('erpField_'+key); if(!node) continue;
    if(type==='file'){ const file=node.files?.[0]; if(file){ notify('Uploading document securely...'); try{ const url=await uploadFile(module,file); data[key==='documentUpload'?'documentUrl':'attachmentUrl']=url; }catch(e){notify(e.message,true);return;} } continue; }
    const val=node.value.trim(); if(type==='number'){ if(val!=='') data[key]=Number(val); } else if(type==='select' && (key==='published'||key==='active')){ data[key]=val==='true'||val==='Yes'; } else if(val!=='') data[key]=val;
  }
  if(module.collection==='timetables'){
    const collision=records.find(r=>r.id!==$('erpEditingId').value && r.day===data.day && (r.period===data.period || (data.teacherUid && r.teacherUid===data.teacherUid && r.startTime===data.startTime)));
    if(collision) return notify('Possible timetable overlap: this class period or teacher is already assigned.',true);
  }
  const editingId=$('erpEditingId').value;
  try{
    const result=editingId?await api.schoolUpdateRecord({collection:module.collection,recordId:editingId,record:{...(selectedRecord||{}),...data}}):await api.schoolCreateRecord({collection:module.collection,record:data});
    notify(editingId?'Record updated successfully.':'Record saved successfully.'); form.reset(); $('erpEditingId').value=''; selectedRecord=null; $('erpFormTitle').textContent='Add '+module.name+' record'; await loadRecords();
  }catch(error){notify(error.message||'Could not save record.',true);}
}
async function deleteRecord(module,row){
  if(!confirm(`Delete this ${module.name} record? This cannot be undone.`)) return;
  try{await api.schoolDeleteRecord({collection:module.collection,recordId:row.id});notify('Record deleted.');await loadRecords();}catch(e){notify(e.message||'Delete failed.',true);}
}
async function loadRazorpay(){
  if(window.Razorpay) return;
  await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://checkout.razorpay.com/v1/checkout.js';s.onload=resolve;s.onerror=()=>reject(new Error('Could not load Razorpay checkout.'));document.head.append(s);});
}
async function payInvoice(invoice){
  try{
    await loadRazorpay(); const {data:order}=await httpsCallable(functions,'createFeePaymentOrder')({invoiceId:invoice.id});
    const checkout=new window.Razorpay({key:order.keyId,amount:order.amount,currency:order.currency,name:'School Axis',description:order.description,order_id:order.orderId,prefill:order.prefill,theme:{color:'#4f46e5'},handler:async response=>{
      try{await api.verifySubscriptionPayment(response);notify('Payment verified by server. Digital receipt has been saved.');await loadRecords();}
      catch(e){notify(e.message||'Payment verification pending. Do not pay again; keep the order ID.',true);}
    }});
    checkout.on('payment.failed',ev=>notify(ev.error?.description||'Payment failed. No fee receipt was recorded.',true));checkout.open();
  }catch(e){notify(e.message||'Could not start fee payment.',true);}
}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function printRecord(module,row){
  const pairs=module.fields.filter(f=>row[f[0]]!==undefined&&row[f[0]]!=='').map(f=>`<tr><th>${esc(f[1])}</th><td>${esc(row[f[0]])}</td></tr>`).join('');
  const title=module.name; const win=window.open('','_blank'); if(!win) return notify('Allow pop-ups to print or save this document as PDF.',true);
  win.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title><style>body{font-family:Arial,sans-serif;padding:32px;color:#142033}h1{color:#12385f;text-align:center}p{text-align:center;color:#078b87;letter-spacing:3px}table{width:100%;border-collapse:collapse;margin-top:28px}th,td{border:1px solid #bbb;padding:10px;text-align:left}th{width:34%;background:#f1f5f9}.sign{display:flex;justify-content:space-between;margin-top:90px}@media print{button{display:none}}</style></head><body><h1>SCHOOL AXIS</h1><p>GO DIGITAL</p><h2>${esc(title)}</h2><table>${pairs}</table><div class="sign"><span>Class Teacher</span><span>Principal Signature</span></div><script>window.onload=()=>window.print()<\/script></body></html>`); win.document.close();
}

async function loadTeachers(){
  if(account?.role!=='principal') return; const box=$('principalTeacherList'); if(!box) return; box.replaceChildren(create('p','text-slate-500','Loading teacher accounts...'));
  try{const {data}=await api.principalListTeachers();box.replaceChildren();if(!data.users.length){box.append(create('p','text-slate-500','No teachers added yet.'));return;}
    data.users.forEach(u=>{const row=create('div','flex flex-wrap items-center justify-between gap-2 border rounded-lg p-3');row.append(create('span','font-semibold',`${u.name} · ${u.loginId} · ${u.phone}`));const b=create('button','px-3 py-1 rounded-lg text-xs font-semibold '+(u.active?'bg-rose-50 text-rose-700':'bg-emerald-50 text-emerald-700'),u.active?'Deactivate':'Activate');b.type='button';b.addEventListener('click',async()=>{try{await api.principalSetTeacherActive({uid:u.uid,active:!u.active});await loadTeachers();}catch(e){$('principalTeacherMessage').textContent=e.message;}});row.append(b);box.append(row);});
  }catch(e){box.replaceChildren(create('p','text-rose-600',e.message||'Could not load teachers.'));}
}
async function addTeacher(e){
  e.preventDefault(); const message=$('principalTeacherMessage');
  try{await api.principalCreateTeacher({name:$('principalTeacherName').value.trim(),loginId:$('principalTeacherLogin').value.trim(),phone:$('principalTeacherPhone').value.trim()});message.textContent='Teacher account created. They can sign in using mobile OTP.';$('principalTeacherForm').reset();await loadTeachers();}
  catch(error){message.textContent=error.message||'Could not add teacher.';}
}
async function loadDashboardSummary(){
  if(!account || !['principal','accountant'].includes(account.role)) return;
  try{
    const {data}=await api.schoolGetDashboardSummary();
    const money=v=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(Number(v)||0);
    if($('summaryStudents'))$('summaryStudents').textContent=String(data.students??0);
    if($('summaryFees'))$('summaryFees').textContent=money(data.feesToday);
    if($('summaryAttendance'))$('summaryAttendance').textContent=`${data.studentsPresent} / ${data.studentsAbsent}`;
    if($('summaryTeachers'))$('summaryTeachers').textContent=String(data.teachersPresent??0);
    if($('summaryExpenses'))$('summaryExpenses').textContent=money(data.expensesToday);
  }catch(error){console.warn('Dashboard summary is not available:',error.message);}
}
function onAccount(event){
  account=event.detail; if(!account) return; renderCards(); loadDashboardSummary();
  const manager=$('principalTeacherManagement'); if(manager){manager.classList.toggle('hidden',account.role!=='principal');if(account.role==='principal')loadTeachers();}
}

$('erpBackBtn')?.addEventListener('click',()=>{$('erpModuleWorkspace').classList.add('hidden');$('erpModuleCards').classList.remove('hidden');selectedModule=null;selectedRecord=null;});
$('erpReloadBtn')?.addEventListener('click',loadRecords);
$('erpRecordForm')?.addEventListener('submit',saveRecord);
$('erpClearBtn')?.addEventListener('click',()=>{ $('erpRecordForm').reset(); $('erpEditingId').value=''; selectedRecord=null; const m=MODULES.find(x=>x.collection===selectedModule); if(m)$('erpFormTitle').textContent='Add '+m.name+' record'; });
$('erpSearch')?.addEventListener('input',renderRecords);
$('principalTeacherForm')?.addEventListener('submit',addTeacher);
window.addEventListener('schoolaxis:account',onAccount);
if(window.SchoolAxisAccount) onAccount({detail:window.SchoolAxisAccount});
