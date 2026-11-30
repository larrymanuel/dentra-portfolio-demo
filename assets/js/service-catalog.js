(()=>{
  const branches=['Cedar Grove','Harbor Point','Meadow Park'];
  const services=[
    {name:'Oral Examination',category:'Checkup',price:500,branches:[...branches],status:'Active',description:'A routine oral assessment to review dental health and identify concerns for follow-up.'},
    {name:'Dental Cleaning',category:'Preventive',price:1200,branches:[...branches],status:'Active',description:'A professional cleaning that removes plaque and surface buildup to support healthy teeth and gums.'},
    {name:'Tooth Extraction',category:'Surgery',price:1500,branches:['Cedar Grove','Harbor Point'],status:'Active',description:'A dental procedure to remove a tooth when it cannot be preserved or is affecting oral health.'},
    {name:'Dental Filling',category:'Restorative',price:2000,branches:[...branches],status:'Active',description:'A restorative treatment that repairs a tooth affected by decay or minor damage.'},
    {name:'Teeth Whitening',category:'Cosmetic',price:5000,branches:['Meadow Park'],status:'Inactive',description:'A cosmetic service intended to lighten tooth discoloration; currently unavailable for new appointments.'}
  ];
  const pageSize=10;
  const state={role:'',query:'',category:'',branch:'',status:'',page:1,sortDirection:1,modal:null};
  let initialized=false;
  const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const money=value=>new Intl.NumberFormat('en-PH',{style:'currency',currency:'PHP',minimumFractionDigits:2}).format(value);
  const categories=()=>[...new Set(services.map(item=>item.category))].sort((a,b)=>a.localeCompare(b));
  function filteredServices(){
    const query=state.query.trim().toLocaleLowerCase();
    return services.filter(item=>(!query||item.name.toLocaleLowerCase().includes(query))&&(!state.category||item.category===state.category)&&(!state.branch||item.branches.includes(state.branch))&&(!state.status||item.status===state.status))
      .sort((a,b)=>a.name.localeCompare(b.name,undefined,{sensitivity:'base'})*state.sortDirection);
  }
  function selectOptions(items,value,allLabel){return '<option value="">'+allLabel+'</option>'+items.map(item=>'<option value="'+esc(item)+'"'+(item===value?' selected':'')+'>'+esc(item)+'</option>').join('')}
  function pagination(total){const pages=Math.max(1,Math.ceil(total/pageSize));state.page=Math.min(state.page,pages);const start=total?(state.page-1)*pageSize:0;return {pages,start,rows:filteredServices().slice(start,start+pageSize)}}
  function render(role){
    state.role=role;
    if(!window.DentraNavigation.roles[role]?.links.includes('Service Catalog'))return '';
    const records=filteredServices(),page=pagination(records.length),rows=page.rows.map(item=>'<tr><td class="service-name">'+esc(item.name)+'</td><td>'+esc(item.category)+'</td><td>'+money(item.price)+'</td><td>'+item.branches.length+' '+(item.branches.length===1?'Branch':'Branches')+'</td><td><span class="service-status '+item.status.toLowerCase()+'">'+item.status+'</span></td><td><button type="button" class="service-view-button" data-service-details="'+esc(item.name)+'">View Details</button></td></tr>').join('');
    const from=records.length?page.start+1:0,to=Math.min(page.start+pageSize,records.length);
    return '<div class="service-catalog-page"><div class="page-heading"><div><p class="eyebrow">'+esc(window.DentraNavigation.roles[role].label)+' workspace</p><h1>Service Catalog</h1><p class="subheading">Read-only reference for available dental services and standard prices.</p></div><span class="date-label">Fictional sample records</span></div>'+ 
      '<section class="service-catalog-panel panel"><form id="serviceCatalogFilters" class="service-catalog-filters"><label class="service-search"><span>Search Service Name</span><input name="query" type="search" value="'+esc(state.query)+'" placeholder="Search service name"></label><label><span>Category</span><select name="category">'+selectOptions(categories(),state.category,'All Categories')+'</select></label><label><span>Branch</span><select name="branch">'+selectOptions(branches,state.branch,'All Branches')+'</select></label><label><span>Status</span><select name="status">'+selectOptions(['Active','Inactive'],state.status,'All')+'</select></label><div class="service-filter-actions"><button type="submit" class="service-apply">Apply Filters</button><button type="button" class="service-clear" data-service-clear>Clear Filters</button></div></form>'+ 
      '<div class="service-table-heading"><h2>Dental services</h2><span>'+records.length+' matching services</span></div><div class="service-table-wrap" role="region" aria-label="Service catalog table" tabindex="0"><table class="service-table"><thead><tr><th scope="col" aria-sort="'+(state.sortDirection===1?'ascending':'descending')+'"><button type="button" class="service-sort" data-service-sort>Service Name '+(state.sortDirection===1?'↑':'↓')+'</button></th><th scope="col">Category</th><th scope="col">Standard Price</th><th scope="col">Available Branches</th><th scope="col">Status</th><th scope="col">Action – View Details</th></tr></thead><tbody>'+(rows||'<tr><td colspan="6" class="service-empty">No services match these filters.</td></tr>')+'</tbody></table></div><div class="service-pagination"><span>Showing '+from+'–'+to+' of '+records.length+' services</span><div><button type="button" data-service-page="prev"'+(state.page<=1?' disabled':'')+'>Previous</button><span>Page '+state.page+' of '+page.pages+'</span><button type="button" data-service-page="next"'+(state.page>=page.pages?' disabled':'')+'>Next</button></div></div></section></div>';
  }
  function applyFilters(form){const values=new FormData(form);state.query=values.get('query')||'';state.category=values.get('category')||'';state.branch=values.get('branch')||'';state.status=values.get('status')||'';state.page=1;document.getElementById('content').innerHTML=render(state.role)}
  function openDetails(name,trigger){const item=services.find(row=>row.name===name);if(!item)return;const titleId='service-modal-title';const branchList=item.branches.map(branch=>'<li>'+esc(branch)+'</li>').join('');const layer=document.createElement('div');layer.className='service-modal-backdrop';layer.dataset.serviceModalBackdrop='true';layer.innerHTML='<section class="service-modal" role="dialog" aria-modal="true" aria-labelledby="'+titleId+'"><header class="service-modal-header"><div><p class="eyebrow">Read-only service details</p><h2 id="'+titleId+'">'+esc(item.name)+'</h2></div><button type="button" class="service-modal-close" aria-label="Close service details">×</button></header><div class="service-modal-content"><dl><div><dt>Service Name</dt><dd>'+esc(item.name)+'</dd></div><div><dt>Service Category</dt><dd>'+esc(item.category)+'</dd></div><div class="service-description"><dt>Description</dt><dd>'+esc(item.description)+'</dd></div><div><dt>Standard Price</dt><dd>'+money(item.price)+'</dd></div><div><dt>Available Branches</dt><dd><ul>'+branchList+'</ul></dd></div><div><dt>Service Status</dt><dd><span class="service-status '+item.status.toLowerCase()+'">'+item.status+'</span></dd></div></dl></div><footer class="service-modal-footer"><button type="button" class="service-modal-close-button">Close</button></footer></section>';
    state.modal={layer,trigger};document.body.append(layer);document.body.classList.add('service-modal-open');layer.querySelector('.service-modal-close').focus();
  }
  function close(restore=true){if(!state.modal)return;const {layer,trigger}=state.modal;layer.remove();state.modal=null;document.body.classList.remove('service-modal-open');if(restore&&trigger?.isConnected)trigger.focus()}
  function init(){if(initialized)return;initialized=true;
    document.addEventListener('submit',event=>{if(event.target.id!=='serviceCatalogFilters')return;event.preventDefault();applyFilters(event.target)});
    document.addEventListener('change',event=>{if(event.target.closest('#serviceCatalogFilters'))applyFilters(event.target.closest('#serviceCatalogFilters'))});
    document.addEventListener('click',event=>{
      const detail=event.target.closest('[data-service-details]');if(detail){openDetails(detail.dataset.serviceDetails,detail);return;}
      if(event.target.closest('[data-service-clear]')){state.query='';state.category='';state.branch='';state.status='';state.page=1;document.getElementById('content').innerHTML=render(state.role);return;}
      if(event.target.closest('[data-service-sort]')){state.sortDirection*=-1;state.page=1;document.getElementById('content').innerHTML=render(state.role);return;}
      const page=event.target.closest('[data-service-page]');if(page&&!page.disabled){state.page+=page.dataset.servicePage==='next'?1:-1;document.getElementById('content').innerHTML=render(state.role);return;}
      if(event.target.closest('.service-modal-close, .service-modal-close-button')||event.target.matches('[data-service-modal-backdrop="true"]'))close();
    });
    document.addEventListener('keydown',event=>{if(event.key==='Escape'&&state.modal)close()});
  }
  const renderServiceCatalog=render;
  render=(role)=>{const html=renderServiceCatalog(role);return filteredServices().length>pageSize?html:html.replace('<div class="service-pagination">','<div class="service-pagination" hidden>')};
  window.DentraServiceCatalog={render,init,close,filteredServices,allServices:()=>services.map(service=>({...service,branches:service.branches.slice()}))};
})();
