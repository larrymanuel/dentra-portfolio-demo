(()=>{
  const records=window.DentraDemoData.appointmentRecords;
  const context=window.DentraDemoData.appointmentContext;
  const statuses=['Upcoming','Waiting','In Progress','Completed','Cancelled','No Show'];
  const pageSize=10;
  const state={role:'',from:'',to:'',status:'',dentist:'',query:'',page:1,sort:'date',direction:1,modalId:null,returnFocus:null};
  const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const dateText=value=>{const [year,month,day]=value.split('-').map(Number);return new Date(year,month-1,day).toLocaleDateString('en-PH',{day:'2-digit',month:'short',year:'numeric'})};
  const timeText=value=>{const [hours,minutes]=value.split(':').map(Number);return new Date(2000,0,1,hours,minutes).toLocaleTimeString('en-PH',{hour:'numeric',minute:'2-digit'})};

  function scoped(role){
    if(role==='dentist')return records.filter(item=>item.dentist===context.selectedDentist);
    if(role==='frontDesk'||role==='branchSupervisor')return records.filter(item=>item.branch===context.selectedBranch);
    return records.slice();
  }
  function filterRecords(role,filters={}){
    const query=(filters.query||'').trim().toLocaleLowerCase();
    return scoped(role).filter(item=>{
      if(filters.from&&item.date<filters.from)return false;
      if(filters.to&&item.date>filters.to)return false;
      if(filters.status&&item.status!==filters.status)return false;
      if(filters.dentist&&item.dentist!==filters.dentist)return false;
      if(query&&!item.patient.toLocaleLowerCase().includes(query)&&!item.reference.toLocaleLowerCase().includes(query))return false;
      return true;
    });
  }
  function sorted(recordsToSort){
    return recordsToSort.slice().sort((a,b)=>{
      const left=a[state.sort],right=b[state.sort];
      const comparison=String(left??'').localeCompare(String(right??''),undefined,{numeric:true,sensitivity:'base'});
      return comparison*state.direction;
    });
  }
  function statusClass(status){return status.toLowerCase().replace(/\s+/g,'-')}
  function selectOptions(items,value,placeholder){return items.map(item=>'<option value="'+esc(item)+'"'+(item===value?' selected':'')+'>'+esc(item||placeholder)+'</option>').join('')}

  function render(role){
    if(state.role!==role){state.role=role;state.from='';state.to='';state.status='';state.dentist='';state.query='';state.page=1;state.sort='date';state.direction=1;}
    const scopedRecords=scoped(role);
    const dentists=[...new Set(scopedRecords.map(item=>item.dentist))].sort();
    const matching=sorted(filterRecords(role,state));
    const pageCount=Math.max(1,Math.ceil(matching.length/pageSize));
    state.page=Math.min(state.page,pageCount);
    const start=(state.page-1)*pageSize;
    const visible=matching.slice(start,start+pageSize);
    const roleContext=role==='dentist'?'Assigned to '+context.selectedDentist:role==='generalSupervisor'?'All branches':'Selected branch: '+context.selectedBranch;
    const sortHeading=(label,key)=>'<th scope="col"><button type="button" class="appointment-sort'+(state.sort===key?' is-sorted':'')+'" data-sort="'+key+'" aria-label="Sort by '+label+'">'+label+(state.sort===key?(state.direction===1?' ↑':' ↓'):'')+'</button></th>';
    const rows=visible.map(item=>'<tr><td>'+esc(item.branch)+'</td><td class="appointment-reference">'+esc(item.reference)+'</td><td>'+esc(item.patient)+'</td><td>'+dateText(item.date)+'</td><td>'+timeText(item.time)+'</td><td>'+esc(item.service)+'</td><td>'+esc(item.dentist)+'</td><td><span class="appointment-status '+statusClass(item.status)+'">'+esc(item.status)+'</span></td><td><button type="button" class="appointment-view" data-appointment-view="'+esc(item.id)+'">View Details</button></td></tr>').join('');
    const range=matching.length?('Showing '+(start+1)+'–'+Math.min(start+pageSize,matching.length)+' of '+matching.length+' matching appointments'):'0 matching appointments';
    return '<div class="appointments-page"><div class="page-heading"><div><p class="eyebrow">'+esc(window.DentraNavigation.roles[role].label)+' workspace</p><h1>Appointments</h1><p class="subheading">Read-only appointment overview · '+esc(roleContext)+'</p></div><span class="date-label">Fictional sample records</span></div>'+
      '<section class="appointments-panel panel"><form id="appointmentFilters" class="appointment-filters"><label class="appointment-search"><span>Search patient or reference</span><input name="query" type="search" value="'+esc(state.query)+'" placeholder="Name or appointment reference"></label><label><span>From Date</span><input name="from" type="date" value="'+esc(state.from)+'"></label><label><span>To Date</span><input name="to" type="date" value="'+esc(state.to)+'"></label><label><span>Appointment Status</span><select name="status">'+selectOptions(['',...statuses],state.status,'All statuses')+'</select></label><label><span>Dentist</span><select name="dentist">'+selectOptions(['',...dentists],state.dentist,'All dentists')+'</select></label><div class="appointment-filter-actions"><button class="appointment-apply" type="submit">Apply Filters</button><button class="appointment-clear" type="button" id="clearAppointmentFilters">Clear Filters</button></div><p class="appointment-filter-message" id="appointmentFilterMessage" aria-live="polite"></p></form>'+
      '<div class="appointment-table-heading"><h2>Appointment records</h2><span>'+range+'</span></div><div class="appointments-table-wrap" role="region" aria-label="Appointment records table" tabindex="0"><table class="appointments-table"><thead><tr>'+sortHeading('Branch','branch')+sortHeading('Appointment Reference','reference')+sortHeading('Patient Name','patient')+sortHeading('Appointment Date','date')+sortHeading('Appointment Time','time')+sortHeading('Dental Service','service')+sortHeading('Assigned Dentist','dentist')+sortHeading('Appointment Status','status')+'<th scope="col">Action</th></tr></thead><tbody>'+(rows||'<tr><td class="appointments-empty" colspan="9">No appointments match these filters.</td></tr>')+'</tbody></table></div>'+
      (matching.length>pageSize?'<div class="appointment-pagination"><span>'+range+'</span><div><button type="button" data-page="prev"'+(state.page<=1?' disabled':'')+'>Previous</button><span>Page '+state.page+' of '+pageCount+'</span><button type="button" data-page="next"'+(state.page>=pageCount?' disabled':'')+'>Next</button></div></div>':'')+'</section></div>';
  }

  function detailField(label,value){return value?'<div class="appointment-detail"><dt>'+esc(label)+'</dt><dd>'+esc(value)+'</dd></div>':''}
  function timelineField(label,value){return value?'<li><span class="timeline-dot"></span><div><b>'+esc(label)+'</b><time>'+esc(value)+'</time></div></li>':''}
  function openModal(id,trigger){
    const item=records.find(record=>record.id===id);if(!item)return;
    closeModal(false);
    state.modalId=id;state.returnFocus=trigger;
    const timeline=item.timeline||{};
    const extra=item.additionalServices?.length?item.additionalServices.map(esc).join(', '):'';
    const modal=document.createElement('div');modal.className='appointment-modal-backdrop';modal.dataset.modalBackdrop='true';modal.innerHTML='<section class="appointment-modal" role="dialog" aria-modal="true" aria-labelledby="appointmentModalTitle"><header class="appointment-modal-header"><div><p class="eyebrow">Read-only appointment</p><h2 id="appointmentModalTitle">'+esc(item.reference)+'</h2></div><button type="button" class="appointment-modal-close" aria-label="Close appointment details">×</button></header><div class="appointment-modal-content"><section><h3>Appointment Information</h3><dl>'+detailField('Appointment Reference',item.reference)+detailField('Appointment Date',dateText(item.date))+detailField('Appointment Time',timeText(item.time))+detailField('Appointment Status',item.status)+detailField('Branch',item.branch)+'</dl></section><section><h3>Patient Information</h3><dl>'+detailField('Patient Name',item.patient)+detailField('Contact Number',item.contact)+detailField('Patient ID',item.patientId)+'</dl></section><section><h3>Service Information</h3><dl>'+detailField('Dental Service',item.service)+detailField('Additional Services',extra)+'</dl></section><section><h3>Staff Information</h3><dl>'+detailField('Assigned Dentist',item.dentist)+detailField('Front Desk Handler',item.handler)+'</dl></section><section class="appointment-timeline-section"><h3>Appointment Timeline</h3><ol class="appointment-timeline">'+timelineField('Appointment Created',timeline.created)+timelineField('Check-in Time',timeline.checkIn)+timelineField('In Progress Time',timeline.inProgress)+timelineField('Completed Time',timeline.completed)+'</ol></section></div></section>';
    document.body.append(modal);document.body.classList.add('appointment-modal-open');modal.querySelector('.appointment-modal-close').focus();
  }
  function closeModal(restoreFocus=true){
    const modal=document.querySelector('.appointment-modal-backdrop');if(!modal)return;
    modal.remove();document.body.classList.remove('appointment-modal-open');state.modalId=null;
    const target=state.returnFocus;state.returnFocus=null;
    if(restoreFocus&&target?.isConnected)target.focus();
  }
  function applyFilters(form){
    const values=new FormData(form);
    const from=values.get('from')||'',to=values.get('to')||'';
    const message=document.getElementById('appointmentFilterMessage');
    if(from&&to&&from>to){message.textContent='From Date must be on or before To Date.';return false;}
    state.from=from;state.to=to;state.status=values.get('status')||'';state.dentist=values.get('dentist')||'';state.query=values.get('query')||'';state.page=1;
    return true;
  }
  function init(){
    document.addEventListener('submit',event=>{if(event.target.id!=='appointmentFilters')return;event.preventDefault();if(applyFilters(event.target))document.getElementById('content').innerHTML=render(state.role)});
    document.addEventListener('click',event=>{
      const view=event.target.closest('[data-appointment-view]');if(view){openModal(view.dataset.appointmentView,view);return;}
      if(event.target.closest('#clearAppointmentFilters')){state.from='';state.to='';state.status='';state.dentist='';state.query='';state.page=1;document.getElementById('content').innerHTML=render(state.role);return;}
      const sortButton=event.target.closest('[data-sort]');if(sortButton){const key=sortButton.dataset.sort;if(state.sort===key)state.direction*=-1;else{state.sort=key;state.direction=1;}document.getElementById('content').innerHTML=render(state.role);return;}
      const pageButton=event.target.closest('[data-page]');if(pageButton&&!pageButton.disabled){state.page+=pageButton.dataset.page==='next'?1:-1;document.getElementById('content').innerHTML=render(state.role);return;}
      if(event.target.closest('.appointment-modal-close')||event.target.matches('[data-modal-backdrop="true"]'))closeModal();
    });
    document.addEventListener('keydown',event=>{if(event.key==='Escape'&&state.modalId)closeModal();});
  }

  window.DentraAppointments={render,init,close:closeModal,filterRecords,getScope:scoped};
})();
