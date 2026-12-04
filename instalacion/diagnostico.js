const tech = document.body.dataset.area === 'tecnologia';
const factors = [
  ['Clientes','Suscripción, pólizas y recibos','Naturaleza|Nacionalidad o residencia|Actividad económica|Ramo o contrato|Medio de pago|Monto de prima|Historial|Beneficiario final|Expediente|Edad|Origen de fondos|Antigüedad|Categoría PEP|Categoría OSFL|Categoría APNFD'],
  ['Empleados','Ingreso y relación laboral','Cargo y acceso|Antigüedad y vinculación|Expediente|Tipo de remuneración|Capacidad de decisión|Ubicación|Vacaciones|Vinculación PEP|Historial disciplinario|Antecedentes|Capacitación|Patrimonio e ingresos|Desvinculaciones previas'],
  ['Proveedores','Alta, contratación y pagos','Expediente|Naturaleza|Nacionalidad|Beneficiario final|Actividad económica|Servicio contratado|Historial|Pagos anuales'],
  ['Reaseguradores','Contraparte y contratos de reaseguro',''],
  ['Intermediarios','Vinculación, operaciones y comisiones','Tipo de intermediario|Expediente|Residencia o nacionalidad|Contrato intermediado|Actividad adicional|Historial|Comisiones anuales|Forma de pago']
];
const materials = tech ? [
  'Diccionario de datos con significado, formato, unidad y catálogo de valores.',
  'Tablas o vistas de origen de las cinco poblaciones, con identificadores y claves de relación.',
  'Extracción inicial al corte, conservando las relaciones entre sujetos, expedientes, pólizas, recibos y movimientos cuando correspondan.',
  'Especificación de la entrega recurrente, con formato, frecuencia y claves para reconocer altas, cambios y bajas.'
] : [
  'Última autoevaluación institucional de riesgos, fecha de corte y anexos utilizados.',
  'Matrices individuales aplicables a los cinco factores, con versión, escalas, ponderaciones y reglas para datos faltantes.',
  'Insumos utilizados al corte, incluidos reportes recibidos, hojas auxiliares, registros manuales y soportes documentales.',
  'Ejemplo de calificación por factor o referencia a la hoja y fila que permiten reproducirlo.',
  'Catálogo de alertas, criterios de revisión y cierre, y formatos de los reportes sistemáticos con su universo y período.'
];
const options = tech ? ['Campo identificado y extraíble','Campo identificado, extracción pendiente','Disponible en otra fuente','Dato ausente','No aplica'] :
 ['Criterio y fuente documentados','Solo criterio documentado','Solo fuente identificada','Solo calificación final','Sin evaluar','No aplica'];
const meta={}, deliveries=materials.map(()=>({})), answers=factors.map(()=>({vars:[]}));
let step=0;
const panel=document.querySelector('#panel'),form=document.querySelector('form'),report=document.querySelector('#report'),actions=document.querySelector('#actions');
function add(parent,tag,value=''){const el=document.createElement(tag);el.textContent=value;parent.append(el);return el}
function field(parent,obj,key,label,{choices,type='text',required=false}={}){
  const wrap=add(parent,'label',label), el=add(wrap,choices?'select':type==='long'?'textarea':'input');
  if(choices){for(const val of ['',...choices]){const opt=add(el,'option',val||'Seleccione');opt.value=val}}
  else if(type!=='long'){el.type=type;if(type==='number'){el.min=0;el.step=1}}
  el.required=required;el.value=obj[key]??'';el.oninput=()=>obj[key]=el.value.trim();return el;
}
function factorForm(i){
  const [name,moment,examples]=factors[i],a=answers[i];
  add(panel,'h2',name);add(panel,'p',tech?moment:'Matriz y antecedentes utilizados para '+name.toLowerCase());
  const scope=field(panel,a,'scope',tech?'Universo al corte':'Cobertura en la autoevaluación',{choices:tech?['Con registros','Cero registros confirmados','Por confirmar']:['Evaluado','Parcialmente evaluado','Sin evaluar','Cero registros confirmados','Por confirmar'],required:true});
  const details=add(panel,'div');
  scope.onchange=()=>{a.scope=scope.value;draw()};
  if(a.scope==='Cero registros confirmados'){field(details,a,'zero','Indique quién confirmó el universo vacío y con qué soporte',{required:true});return}
  if(tech)field(details,a,'volume','Total de registros al corte, si se conoce',{type:'number'});
  field(details,a,'source',tech?'Sistema, tablas, claves de enlace y responsable de extracción':'Instrumento, versión, hojas y fuentes compartidas por varias variables',{type:'long'});
  add(details,'p',examples?'Registre las variables aplicables. Referencias para este factor: '+examples.split('|').join(', ')+'.':'Identifique las variables según el instrumento de la institución. Puede dejar pendiente la identificación de la matriz.');
  a.vars.forEach((v,j)=>{
    const box=add(details,'fieldset');add(box,'legend','Variable '+(j+1));
    field(box,v,'name','Nombre de la variable o dato',{required:true});
    field(box,v,'state','Disponibilidad declarada',{choices:options,required:true});
    field(box,v,'detail',tech?'Sistema, tabla, campo, significado, unidad y valores admitidos':'Criterio, dato utilizado y ubicación del soporte (libro, hoja, reporte o expediente)',{type:'long'});
    if(tech){
      field(box,v,'when','Momento de captura, período cubierto y relación con el sujeto');
      for(const [key,label] of [['new','Altas recientes'],['old','Cartera histórica']]){
        add(box,'strong',label);field(box,v,key+'period','Período y universo aplicable');
        for(const [suffix,caption] of [['total','Total aplicable'],['valid','Válidos'],['empty','Vacíos'],['invalid','Inválidos'],['na','No aplicables, fuera del total']])field(box,v,key+suffix,caption,{type:'number'});
      }
    }else{field(box,v,'rule','Tratamiento de los faltantes o motivo de la excepción')}
    const del=add(box,'button','Quitar variable');del.type='button';del.onclick=()=>{a.vars.splice(j,1);draw()};
  });
  const more=add(details,'button','Añadir variable o campo');more.type='button';more.onclick=()=>{a.vars.push({});draw();panel.querySelector('fieldset:last-of-type input')?.focus()};
  field(details,a,'pending','Material que entregará, dato pendiente o motivo por el que falta identificar las variables',{type:'long',required:!a.vars.length});
}
function draw(){
  panel.replaceChildren();document.querySelector('progress').max=7;document.querySelector('progress').value=step+1;add(panel,'p','Paso '+(step+1)+' de 7');
  if(step===0){
    add(panel,'h2','Datos de la instalación');add(panel,'p','Indique qué puede entregar su área. Al finalizar podrá guardar el plan en PDF y remitir los recaudos por el canal acordado. Las respuestas permanecen en esta pestaña.');
    field(panel,meta,'institution','Institución',{required:true});field(panel,meta,'cut','Fecha de corte',{type:'date',required:true});field(panel,meta,'unit','Unidad responsable',{required:true});
  }else if(step===1){
    add(panel,'h2','Recaudos para la instalación');
    materials.forEach((m,i)=>{const b=add(panel,'fieldset');add(b,'legend',m);field(b,deliveries[i],'status','Estado de entrega',{choices:['Disponible','Parcial','Pendiente de localizar','Por elaborar'],required:true});field(b,deliveries[i],'owner','Responsable',{required:true});field(b,deliveries[i],'date','Fecha prevista, si está acordada',{type:'date'});field(b,deliveries[i],'ref','Referencia, período o detalle pendiente')});
  }else factorForm(step-2);
  document.querySelector('#back').disabled=!step;document.querySelector('#next').textContent=step===6?'Generar plan de trabajo':'Continuar';
}
function show(){
  report.replaceChildren();form.hidden=true;actions.hidden=false;report.hidden=false;add(report,'h2','Solicitudes y plan de trabajo');add(report,'p',[meta.institution,meta.unit,meta.cut].join(' · '));
  add(report,'h2','Recaudos solicitados');materials.forEach((m,i)=>{const d=deliveries[i];add(report,'h3',m);add(report,'p',[d.status,d.owner,d.date||'Fecha por acordar',d.ref].filter(Boolean).join(' · '))});
  add(report,'h2','Preparación declarada al corte');
  answers.forEach((a,i)=>{add(report,'h3',factors[i][0]);add(report,'p',a.scope);
    if(a.scope==='Cero registros confirmados'){add(report,'p','Entregar confirmación del universo vacío. '+a.zero);return}
    if(a.volume)add(report,'p','Registros declarados: '+a.volume);if(a.source)add(report,'p',a.source);
    for(const state of options){const n=a.vars.filter(v=>v.state===state).length;if(n)add(report,'p',state+' — '+n+' de '+a.vars.length+' variables declaradas')}
    if(!a.vars.length)add(report,'p','Pendiente identificar las variables del factor.');
    for(const v of a.vars){const b=add(report,'article');add(b,'h4',v.name+' · '+v.state);
      const req=tech?['Entregar diccionario y extracción del campo.','Confirmar formato y fecha de extracción.','Identificar fuente, responsable y clave de enlace.','Confirmar el dato faltante y su alcance.','Entregar el criterio de exclusión.']:['Entregar criterio y soporte del cálculo.','Localizar el insumo utilizado al corte.','Entregar la regla de calificación.','Entregar el resultado e identificar su origen.','Indicar el motivo y alcance de la omisión.','Entregar el criterio de exclusión.'];
      add(b,'p',[req[options.indexOf(v.state)],v.detail,v.when,v.rule].filter(Boolean).join('\n'));
      if(tech)for(const [k,l] of [['new','Altas recientes'],['old','Histórico']])add(b,'p',l+' · '+(v[k+'period']||'Período por confirmar')+' · '+['total','valid','empty','invalid','na'].map((s,i)=>['Aplicables','Válidos','Vacíos','Inválidos','No aplicables'][i]+' '+(v[k+s]||'por confirmar')).join(' · '));
    }if(a.pending)add(report,'p','Seguimiento: '+a.pending)});
  add(report,'h2','Después de la entrega');add(report,'p','Remita los recaudos al contacto de instalación. Argos contrastará ambas entregas por factor y variable, validará las equivalencias con una extracción y comunicará qué registros pueden cargarse y evaluarse. Las diferencias quedarán en el plan con el dato requerido y el responsable de aclararlas.');window.scrollTo(0,0);
}
form.onsubmit=e=>{e.preventDefault();if(tech&&step>=2&&answers[step-2].scope!=='Cero registros confirmados'){for(const v of answers[step-2].vars)for(const k of ['new','old']){const nums=['total','valid','empty','invalid'].map(s=>v[k+s]);if(nums.every(n=>n!==undefined&&n!=='')&&+nums[0]!==+nums[1]+ +nums[2]+ +nums[3]){window.alert('Revise '+v.name+': válidos, vacíos e inválidos deben sumar el total aplicable.');return}}}
 if(step===6)show();else{step++;draw();window.scrollTo(0,0)}};
document.querySelector('#back').onclick=()=>{step--;draw()};
document.querySelector('#edit').onclick=()=>{actions.hidden=true;report.hidden=true;form.hidden=false;draw()};
document.querySelector('#pdf').onclick=()=>window.print();
draw();
