(()=>{
  const data=window.DentraDemoData;
  const records=data.queueRecords;
  const context=data.queueContext;
  const statuses=['Waiting','In Progress','Completed'];
  const pageSize=10;
  const state={role:'',from:'',to:'',status:'',dentist:'',query:'',page:1,sort:'scheduledDate',direction:1,modalStack:[]};
  let modalSequence=0;
  const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const dateText=value=>{const [year,month,day]=value.split('-').map(Number);return new Date(year,month-1,day).toLocaleDateString('en-PH',{day:'2-digit',month:'short',year:'numeric'})};
  const timeText=value=>{if(!value)return '';const [hours,minutes]=value.split(':').map(Number);return new Date(2000,0,1,hours,minutes).toLocaleTimeString('en-PH',{hour:'numeric',minute:'2-digit'})};
  const currency=value=>new Intl.NumberFormat('en-PH',{style:'currency',currency:'PHP',minimumFractionDigits:2}).format(value);

  function scoped(role){
    if(role==='frontDesk'||role==='branchSupervisor')return records.filter(item=>item.branch===context.selectedBranch);
    if(role==='generalSupervisor')return records.slice();
    return [];
  }
  function filterRecords(role,filters={}){
    const query=(filters.query||'').trim().toLocaleLowerCase();
    return scoped(role).filter(item=>{
      if(filters.from&&item.scheduledDate<filters.from)return false;
      if(filters.to&&item.scheduledDate>filters.to)return false;
      if(filters.status&&item.status!==filters.status)return false;
      if(filters.dentist&&item.dentist!==filters.dentist)return false;
      if(query&&!item.patient.toLocaleLowerCase().includes(query)&&!item.queueNumber.toLocaleLowerCase().includes(query)&&!item.appointmentReference.toLocaleLowerCase().includes(query))return false;
      return true;
    });
  }
  function sortRows(rows,key=state.sort,direction=state.direction){const value=item=>key==='scheduledAt'?item.scheduledDate+'T'+item.scheduledTime:item[key];return rows.slice().sort((a,b)=>String(value(a)??'').localeCompare(String(value(b)??''),undefined,{numeric:true,sensitivity:'base'})*direction)}
  function summaryCounts(role,filters=state){const visible=filterRecords(role,filters);return Object.fromEntries(statuses.map(status=>[status,visible.filter(item=>item.status===status).length]));}
  function statusClass(status){return status.toLowerCase().replace(/\s+/g,'-')}
  function options(items,value,placeholder){return items.map(item=>'<option value="'+esc(item)+'"'+(item===value?' selected':'')+'>'+(item?esc(item):placeholder)+'</option>').join('')}
  function metric(label,count,icon){return '<article class="queue-metric"><span class="queue-metric-icon">'+icon+'</span><div><p>'+label+'</p><b>'+count+'</b></div></article>'}
  function render(role){
    if(state.role!==role){state.role=role;state.from='';state.to='';state.status='';state.dentist='';state.query='';state.page=1;state.sort='scheduledDate';state.direction=1;}
    const matching=sortRows(filterRecords(role,state));
    const counts=summaryCounts(role,state);
    const pageCount=Math.max(1,Math.ceil(matching.length/pageSize));state.page=Math.min(state.page,pageCount);
    const start=(state.page-1)*pageSize,visible=matching.slice(start,start+pageSize);
    const dentists=[...new Set(scoped(role).map(item=>item.dentist))].sort();
    const scopeLabel=role==='generalSupervisor'?'All branches':'Selected branch: '+context.selectedBranch;
    const sortHead=(label,key)=>'<th scope="col"><button type="button" class="queue-sort'+(state.sort===key?' is-sorted':'')+'" data-queue-sort="'+key+'">'+label+(state.sort===key?(state.direction===1?' ↑':' ↓'):'')+'</button></th>';
    const bodyRows=visible.map(item=>'<tr class="queue-row-status-'+statusClass(item.status)+'"><td>'+esc(item.branch)+'</td><td class="queue-number">'+esc(item.queueNumber)+'</td><td>'+esc(item.patient)+'</td><td>'+esc(item.appointmentReference)+'</td><td>'+dateText(item.scheduledDate)+' · '+timeText(item.scheduledTime)+'</td><td>'+(item.checkInTime?timeText(item.checkInTime):'<span class="queue-unavailable">Not checked in</span>')+'</td><td>'+esc(item.dentist)+'</td><td>'+esc(item.service)+'</td><td><span class="queue-status '+statusClass(item.status)+'">'+esc(item.status)+'</span></td><td><button type="button" class="queue-view" data-queue-view="'+esc(item.id)+'">View Details</button></td></tr>').join('');
    const countText=matching.length?'Showing '+(start+1)+'–'+Math.min(start+pageSize,matching.length)+' of '+matching.length+' matching queue records':'0 matching queue records';
    return '<div class="queue-page"><div class="page-heading"><div><p class="eyebrow">'+esc(window.DentraNavigation.roles[role].label)+' workspace</p><h1>Front Desk Queue</h1><p class="subheading">Read-only queue overview · '+esc(scopeLabel)+'</p></div><span class="date-label">November 2026 demo data</span></div>'+
      '<div class="queue-summary">'+metric('Waiting',counts.Waiting,'◷')+metric('In Progress',counts['In Progress'],'◉')+metric('Completed',counts.Completed,'✓')+'</div>'+
      '<section class="queue-panel panel"><form id="queueFilters" class="queue-filters"><label class="queue-search"><span>Search patient, queue number, or reference</span><input name="query" type="search" value="'+esc(state.query)+'" placeholder="Name, queue number, or reference"></label><label><span>Date</span><input name="date" type="date" value="'+esc(state.from)+'"></label><label><span>Queue Status</span><select name="status">'+options(['',...statuses],state.status,'All statuses')+'</select></label><label><span>Dentist</span><select name="dentist">'+options(['',...dentists],state.dentist,'All dentists')+'</select></label><div class="queue-filter-actions"><button type="submit" class="queue-apply">Apply Filters</button><button type="button" class="queue-clear" id="clearQueueFilters">Clear Filters</button></div><p id="queueFilterMessage" class="queue-filter-message" aria-live="polite"></p></form>'+
      '<div class="queue-table-heading"><h2>Queue records</h2><span>'+countText+'</span></div><div class="queue-table-wrap" role="region" aria-label="Front desk queue records" tabindex="0"><table class="queue-table"><thead><tr>'+sortHead('Branch','branch')+sortHead('Queue Number','queueNumber')+sortHead('Patient Name','patient')+sortHead('Appointment Reference','appointmentReference')+sortHead('Scheduled Time','scheduledAt')+sortHead('Check-in Time','checkInTime')+sortHead('Assigned Dentist','dentist')+sortHead('Dental Service','service')+sortHead('Queue Status','status')+'<th scope="col">Action</th></tr></thead><tbody>'+(bodyRows||'<tr><td colspan="10" class="queue-empty">No queue records match these filters.</td></tr>')+'</tbody></table></div>'+
      (matching.length>pageSize?'<div class="queue-pagination"><span>'+countText+'</span><div><button type="button" data-queue-page="prev"'+(state.page<=1?' disabled':'')+'>Previous</button><span>Page '+state.page+' of '+pageCount+'</span><button type="button" data-queue-page="next"'+(state.page>=pageCount?' disabled':'')+'>Next</button></div></div>':'')+'</section></div>';
  }

  function field(label,value){return value?'<div class="queue-detail-field"><dt>'+esc(label)+'</dt><dd>'+esc(value)+'</dd></div>':''}
  function timeline(label,value){return value?'<li><span class="queue-timeline-dot"></span><div><b>'+esc(label)+'</b><time>'+esc(value)+'</time></div></li>':''}
  function pushModal(title,content,trigger,label){
    const layer=document.createElement('div');layer.className='queue-modal-backdrop';layer.dataset.queueBackdrop='true';layer.style.zIndex=String(20+state.modalStack.length);
    const titleId='queueModalTitle-'+(++modalSequence);
    layer.innerHTML='<section class="queue-modal" role="dialog" aria-modal="true" aria-labelledby="'+titleId+'"><header class="queue-modal-header"><div><p class="eyebrow">Read-only queue history</p><h2 id="'+titleId+'">'+esc(title)+'</h2></div><button type="button" class="queue-modal-close" aria-label="Close '+esc(label)+'">×</button></header><div class="queue-modal-content">'+content+'</div></section>';
    state.modalStack.push({element:layer,returnFocus:trigger});document.body.append(layer);document.body.classList.add('queue-modal-open');layer.querySelector('.queue-modal-close').focus();
  }
  function closeModal(restoreFocus=true){
    const current=state.modalStack.pop();if(!current)return;
    current.element.remove();
    if(!state.modalStack.length)document.body.classList.remove('queue-modal-open');
    const target=current.returnFocus;if(restoreFocus&&target?.isConnected)target.focus();
  }
  function closeAll(restoreFocus=false){while(state.modalStack.length)closeModal(restoreFocus)}
  function openDetails(id,trigger){
    const item=records.find(record=>record.id===id&&scoped(state.role).some(row=>row.id===id));if(!item)return;
    const previous=data.queuePreviousAppointments.filter(row=>item.patientId&&row.patientId===item.patientId).sort((a,b)=>b.date.localeCompare(a.date));
    const payments=data.queuePayments.filter(row=>item.patientId&&row.patientId===item.patientId).sort((a,b)=>b.date.localeCompare(a.date));
    const tl=item.timeline||{};
    const details='<div class="queue-modal-sections"><section><h3>Queue Information</h3><dl>'+field('Queue Number',item.queueNumber)+field('Current Queue Status',item.status)+field('Branch',item.branch)+'</dl></section><section><h3>Patient Information</h3><dl>'+field('Patient Name',item.patient)+field('Contact Number',item.contact)+field('Patient ID',item.patientId)+'</dl></section><section><h3>Appointment Information</h3><dl>'+field('Appointment Reference',item.appointmentReference)+field('Scheduled Date',dateText(item.scheduledDate))+field('Scheduled Time',timeText(item.scheduledTime))+field('Check-in Time',item.checkInTime?timeText(item.checkInTime):'')+field('Assigned Dentist',item.dentist)+field('Dental Service',item.service)+field('Additional Services',(item.additionalServices||[]).join(', '))+'</dl></section><section><h3>Queue Timeline</h3><ol class="queue-timeline">'+timeline('Appointment Created',tl.created)+timeline('Check-in Time',tl.checkIn)+timeline('In Progress Time',tl.inProgress)+timeline('Completed Time',tl.completed)+'</ol></section></div><div class="queue-history-actions"><button type="button" data-queue-history="previous" data-patient-id="'+esc(item.patientId||'')+'">Previous Appointments</button><button type="button" data-queue-history="payments" data-patient-id="'+esc(item.patientId||'')+'">Payment History</button></div>';
    pushModal('Queue details · '+item.queueNumber,details,trigger,'queue details');
  }
  function previousHistory(patientId,trigger){
    const rows=data.queuePreviousAppointments.filter(row=>patientId&&row.patientId===patientId).sort((a,b)=>b.date.localeCompare(a.date));
    const table=rows.length?'<div class="queue-history-table-wrap"><table class="queue-history-table"><thead><tr><th>Branch</th><th>Appointment Reference</th><th>Appointment Date</th><th>Dental Service</th><th>Assigned Dentist</th><th>Appointment Status</th></tr></thead><tbody>'+rows.map(row=>'<tr><td>'+esc(row.branch)+'</td><td>'+esc(row.reference)+'</td><td>'+dateText(row.date)+'</td><td>'+esc(row.service)+'</td><td>'+esc(row.dentist)+'</td><td><span class="queue-status completed">'+esc(row.status)+'</span></td></tr>').join('')+'</tbody></table></div>':'<p class="queue-history-empty">No previous appointment records are available in this fictional sample.</p>';
    pushModal('Previous Appointments',table,trigger,'previous appointments');
  }
  function paymentHistory(patientId,trigger){
    const rows=data.queuePayments.filter(row=>patientId&&row.patientId===patientId).sort((a,b)=>b.date.localeCompare(a.date));
    const table=rows.length?'<div class="queue-history-table-wrap"><table class="queue-history-table queue-payment-table"><thead><tr><th>Branch</th><th>Bill Reference</th><th>Appointment Reference</th><th>Payment Date</th><th>Services Charged</th><th>Total Amount</th><th>Amount Paid</th><th>Remaining Balance</th><th>Payment Status</th></tr></thead><tbody>'+rows.map(row=>'<tr><td>'+esc(row.branch)+'</td><td>'+esc(row.billReference)+'</td><td>'+esc(row.appointmentReference)+'</td><td>'+dateText(row.date)+'</td><td>'+esc(row.services)+'</td><td>'+currency(row.totalAmount)+'</td><td>'+currency(row.amountPaid)+'</td><td>'+currency(row.remainingBalance)+'</td><td><span class="queue-payment-status '+(row.status==='Paid'?'paid':'partial')+'">'+esc(row.status)+'</span></td></tr>').join('')+'</tbody></table></div>':'<p class="queue-history-empty">No payment history is available in this fictional sample.</p>';
    pushModal('Payment History',table,trigger,'payment history');
  }
  function applyFilters(form){
    const values=new FormData(form),date=values.get('date')||'';
    state.from=date;state.to=date;state.status=values.get('status')||'';state.dentist=values.get('dentist')||'';state.query=values.get('query')||'';state.page=1;
  }
  function init(){
    document.addEventListener('submit',event=>{if(event.target.id!=='queueFilters')return;event.preventDefault();applyFilters(event.target);document.getElementById('content').innerHTML=render(state.role)});
    document.addEventListener('click',event=>{
      const view=event.target.closest('[data-queue-view]');if(view){openDetails(view.dataset.queueView,view);return;}
      const history=event.target.closest('[data-queue-history]');if(history){if(history.dataset.queueHistory==='previous')previousHistory(history.dataset.patientId,history);else paymentHistory(history.dataset.patientId,history);return;}
      if(event.target.closest('#clearQueueFilters')){state.from='';state.to='';state.status='';state.dentist='';state.query='';state.page=1;document.getElementById('content').innerHTML=render(state.role);return;}
      const sort=event.target.closest('[data-queue-sort]');if(sort){const key=sort.dataset.queueSort;if(state.sort===key)state.direction*=-1;else{state.sort=key;state.direction=1;}document.getElementById('content').innerHTML=render(state.role);return;}
      const page=event.target.closest('[data-queue-page]');if(page&&!page.disabled){state.page+=page.dataset.queuePage==='next'?1:-1;document.getElementById('content').innerHTML=render(state.role);return;}
      if(event.target.closest('.queue-modal-close')||event.target.matches('[data-queue-backdrop="true"]'))closeModal();
    });
    document.addEventListener('keydown',event=>{if(event.key==='Escape'&&state.modalStack.length)closeModal();});
  }
  window.DentraQueue={render,init,closeAll,filterRecords,getScope:scoped,summaryCounts,sortRows,formatCurrency:currency};
})();
