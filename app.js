// Estado Global
let detainees = [];

// Inicialización
document.addEventListener('DOMContentLoaded', async () => {
    await loadData();
    renderTable();
});

// Navegación principal adaptada al nuevo Menú Superior
function switchView(viewId) {
    document.querySelectorAll('.view-section').forEach(el => el.classList.remove('active'));
    document.getElementById(viewId).classList.add('active');

    document.querySelectorAll('.nav-btn').forEach(el => el.classList.remove('active'));
    if(event && event.currentTarget && event.currentTarget.classList.contains('nav-btn')){
        event.currentTarget.classList.add('active');
    }

    if (viewId === 'view-listado') {
        renderTable();
        document.getElementById('searchInput').value = '';
    } else if (viewId === 'view-nuevo') {
        resetForm();
    }
}

function goHome() {
    switchView('view-home');
    document.querySelectorAll('.nav-btn')[0].classList.add('active');
}

function focusSearch() {
    switchView('view-listado');
    document.querySelectorAll('.nav-btn')[2].classList.add('active');
    const searchInput = document.getElementById('searchInput');
    if(searchInput) {
        window.setTimeout(() => searchInput.focus(), 100);
    }
}

// Navegación del Formulario
function switchFormTab(tabId, el) {
    document.querySelectorAll('.form-tab-content').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    
    document.getElementById(tabId).classList.add('active');
    el.classList.add('active');
}

// Lógica de Foto
function previewPhoto(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        const base64Str = e.target.result;
        document.getElementById('photoImg').src = base64Str;
        document.getElementById('photoImg').style.display = 'block';
        document.getElementById('f_foto_base64').value = base64Str;
        document.querySelector('.photo-preview-box i').style.display = 'none';
        document.querySelector('.photo-preview-box p').style.display = 'none';
    }
    reader.readAsDataURL(file);
}

function clearPhoto() {
    document.getElementById('f_foto').value = '';
    document.getElementById('f_foto_base64').value = '';
    document.getElementById('photoImg').style.display = 'none';
    document.getElementById('photoImg').src = '';
    document.querySelector('.photo-preview-box i').style.display = 'block';
    document.querySelector('.photo-preview-box p').style.display = 'block';
}

// Cargar Datos del Servidor (Red Local)
async function loadData() {
    try {
        const res = await fetch('/api/detainees');
        if (res.ok) {
            detainees = await res.json();
        } else {
            console.error("Error de servidor");
        }
    } catch(err) {
        console.error("No se pudo conectar al servidor:", err);
        showToast('Error de conexión con la Base de Red', true);
    }
}

async function saveDetainee(e) {
    e.preventDefault();

    const id = document.getElementById('detaineeId').value || 'D_' + new Date().getTime().toString() + Math.floor(Math.random()*1000);
    
    const detainee = {
        id: id,
        // Tab 1
        apellidos: document.getElementById('f_apellidos').value.toUpperCase(),
        nombres: document.getElementById('f_nombres').value.toUpperCase(),
        alias: document.getElementById('f_alias').value.toUpperCase(),
        dni: document.getElementById('f_dni').value,
        nacimiento: document.getElementById('f_nacimiento').value.toUpperCase(),
        nacionalidad: document.getElementById('f_nacionalidad').value.toUpperCase(),
        domicilio: document.getElementById('f_domicilio').value.toUpperCase(),
        estado_civil: document.getElementById('f_estado_civil').value,
        instruccion: document.getElementById('f_instruccion').value.toUpperCase(),
        profesion: document.getElementById('f_profesion').value.toUpperCase(),
        padre: document.getElementById('f_padre').value.toUpperCase(),
        madre: document.getElementById('f_madre').value.toUpperCase(),

        // Tab 2
        foto: document.getElementById('f_foto_base64').value,
        estatura: document.getElementById('f_estatura').value.toUpperCase(),
        contextura: document.getElementById('f_contextura').value.toUpperCase(),
        cutis: document.getElementById('f_cutis').value.toUpperCase(),
        cabello: document.getElementById('f_cabello').value.toUpperCase(),
        barba: document.getElementById('f_barba').value.toUpperCase(),
        senas: document.getElementById('f_senas').value.toUpperCase(),

        // Tab 3
        dependencia: document.getElementById('f_dependencia').value.toUpperCase(),
        fecha_detencion: document.getElementById('f_fecha_detencion').value,
        delito: document.getElementById('f_delito').value.toUpperCase(),
        modalidad: document.getElementById('f_modalidad').value.toUpperCase(),
        ufij: document.getElementById('f_ufij').value.toUpperCase(),
        juzgado: document.getElementById('f_juzgado').value.toUpperCase(),
        depto_judicial: document.getElementById('f_depto_judicial').value.toUpperCase(),
        causa_nro: document.getElementById('f_causa_nro').value.toUpperCase(),
        victima: document.getElementById('f_victima').value.toUpperCase(),
        prontuario: document.getElementById('f_prontuario').value.toUpperCase(),
        fecha_libertad: document.getElementById('f_fecha_libertad').value,
        destino_remision: document.getElementById('f_destino_remision').value.toUpperCase(),
    };

    try {
        const res = await fetch('/api/detainees', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(detainee)
        });
        
        if (res.ok) {
            showToast('Legajo guardado en el Sistema Central');
            await loadData();
            switchView('view-listado'); 
        } else {
            showToast('Error al guardar en el servidor', true);
        }
    } catch(err) {
        showToast('Fallo la conexión', true);
    }
}

// Renderizado de la Tabla
function renderTable(filterText = '') {
    const tbody = document.getElementById('detaineeTableBody');
    tbody.innerHTML = '';

    const lowerFilter = filterText.toLowerCase();
    
    // Sort by date (newest first)
    const sorted = [...detainees].sort((a, b) => new Date(b.fecha_detencion) - new Date(a.fecha_detencion));

    sorted.forEach(d => {
        const searchText = `${d.nombres} ${d.apellidos} ${d.dni} ${d.delito} ${d.causa_nro}`.toLowerCase();
        
        if (filterText && !searchText.includes(lowerFilter)) return;

        const tr = document.createElement('tr');
        
        // Foto
        const fotoSrc = d.foto || 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjOTRhM2I4IiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PGNpcmNsZSBjeD0iMTIiIGN5PSI4IiByPSI1Ii8+PHBhdGggZD0iTTIwIDIxYThsLTIuNTMtLjgzYy0xLjI0LS40MS0yLjQtLjctMy40Ny0uODJhMS42NiAxLjY2IDAgMCAwLTEuMS4yYy0xLjAyLjI3LTIuMDMuNTctMy4wNS44NmExLjY4IDEuNjggMCAwIDEtMS4xMy0uMmMtMS4wNi0uMy0yLjE4LS42LTMuNDctLjg0TDIgMjEiLz48L3N2Zz4=';
        
        // Fecha formateada
        let fechaFormat = d.fecha_detencion;
        if (fechaFormat) {
            const parts = fechaFormat.split('-');
            fechaFormat = `${parts[2]}/${parts[1]}/${parts[0]}`;
        }

        tr.innerHTML = `
            <td><img src="${fotoSrc}" class="thumb-img" alt="Foto"></td>
            <td><strong>D.N.I.<br>${d.dni}</strong></td>
            <td><strong>${d.apellidos}</strong><br>${d.nombres}</td>
            <td>${d.delito}</td>
            <td>${d.ufij}</td>
            <td>${fechaFormat}</td>
            <td>
                <button class="btn btn-primary btn-sm" onclick="viewLegajo('${d.id}')" title="Ver e Imprimir"><i class="fa-solid fa-file-pdf"></i></button>
                <button class="btn btn-secondary btn-sm" onclick="editDetainee('${d.id}')" title="Editar"><i class="fa-solid fa-pen"></i></button>
                <button class="btn btn-danger btn-sm" onclick="deleteDetainee('${d.id}')" title="Borrar"><i class="fa-solid fa-trash"></i></button>
            </td>
        `;
        tbody.appendChild(tr);
    });

    if (tbody.children.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:30px;">No se encontraron registros.</td></tr>`;
    }
}

function filterTable() {
    renderTable(document.getElementById('searchInput').value);
}

// Reset Form
function resetForm() {
    document.getElementById('detaineeForm').reset();
    document.getElementById('detaineeId').value = '';
    document.getElementById('formTitle').innerHTML = '<i class="fa-solid fa-user-plus"></i> AGREGAR DETENIDO';
    clearPhoto();
    document.querySelector('.tab-btn:first-child').click();
}

// Delete
async function deleteDetainee(id) {
    if (confirm('ATENCIÓN: ¿Está seguro de eliminar este Legajo? Esta acción no se puede deshacer y se borrará de todos los equipos.')) {
        try {
            const res = await fetch(`/api/detainees/${id}`, { method: 'DELETE' });
            if (res.ok) {
                showToast('Legajo eliminado del Sistema Central', true);
                await loadData();
                renderTable();
            }
        } catch(err) {
            showToast('Error al borrar', true);
        }
    }
}

// Edit
function editDetainee(id) {
    const d = detainees.find(x => x.id === id);
    if (!d) return;

    switchView('view-nuevo');
    document.getElementById('formTitle').innerHTML = `<i class="fa-solid fa-pen"></i> ACTUALIZAR LEGAJO: ${d.apellidos}`;

    // Fill data
    document.getElementById('detaineeId').value = d.id;
    
    document.getElementById('f_apellidos').value = d.apellidos;
    document.getElementById('f_nombres').value = d.nombres;
    document.getElementById('f_alias').value = d.alias || '';
    document.getElementById('f_dni').value = d.dni;
    document.getElementById('f_nacimiento').value = d.nacimiento || '';
    document.getElementById('f_nacionalidad').value = d.nacionalidad || 'ARGENTINA';
    document.getElementById('f_domicilio').value = d.domicilio || '';
    document.getElementById('f_estado_civil').value = d.estado_civil || 'SOLTERO/A';
    document.getElementById('f_instruccion').value = d.instruccion || '';
    document.getElementById('f_profesion').value = d.profesion || '';
    document.getElementById('f_padre').value = d.padre || '';
    document.getElementById('f_madre').value = d.madre || '';

    if (d.foto) {
        document.getElementById('photoImg').src = d.foto;
        document.getElementById('photoImg').style.display = 'block';
        document.getElementById('f_foto_base64').value = d.foto;
        document.querySelector('.photo-preview-box i').style.display = 'none';
        document.querySelector('.photo-preview-box p').style.display = 'none';
    } else {
        clearPhoto();
    }

    document.getElementById('f_estatura').value = d.estatura || '';
    document.getElementById('f_contextura').value = d.contextura || '';
    document.getElementById('f_cutis').value = d.cutis || '';
    document.getElementById('f_cabello').value = d.cabello || '';
    document.getElementById('f_barba').value = d.barba || '';
    document.getElementById('f_senas').value = d.senas || '';

    document.getElementById('f_dependencia').value = d.dependencia || 'COMISARIA LUJAN PRIMERA';
    document.getElementById('f_fecha_detencion').value = d.fecha_detencion;
    document.getElementById('f_delito').value = d.delito || '';
    document.getElementById('f_modalidad').value = d.modalidad || '';
    document.getElementById('f_ufij').value = d.ufij || '';
    document.getElementById('f_juzgado').value = d.juzgado || '';
    document.getElementById('f_depto_judicial').value = d.depto_judicial || 'MERCEDES';
    document.getElementById('f_causa_nro').value = d.causa_nro || '';
    document.getElementById('f_victima').value = d.victima || '';
    document.getElementById('f_prontuario').value = d.prontuario || '';
    document.getElementById('f_fecha_libertad').value = d.fecha_libertad || '';
    document.getElementById('f_destino_remision').value = d.destino_remision || '';
}

// Ver y Imprimir Legajo
function viewLegajo(id) {
    const d = detainees.find(x => x.id === id);
    if (!d) return;

    const modal = document.getElementById('printModal');
    const content = document.getElementById('legajoContent');

    const fotoHtml = d.foto ? `<img src="${d.foto}">` : `<span>SIN FOTO</span>`;

    let fechaFormat = d.fecha_detencion;
    if (fechaFormat) {
        const parts = fechaFormat.split('-');
        fechaFormat = `${parts[2]}/${parts[1]}/${parts[0]}`;
    }

    // HTML del Legajo Policía formato A4
    content.innerHTML = `
        <div class="legajo-header">
            <h3>POLICÍA DE LA PROVINCIA DE BUENOS AIRES</h3>
            <h1>LEGAJO DE DETENIDO</h1>
            <h3>${d.dependencia}</h3>
        </div>

        <div class="legajo-body">
            
            <div class="legajo-top-grid">
                <div class="legajo-photo-container">
                    ${fotoHtml}
                </div>
                
                <div class="legajo-details">
                    <div class="legajo-section" style="margin-top:0;">
                        <div class="legajo-section-title">Datos Judiciales del Hecho</div>
                        <div class="legajo-row"><div class="legajo-label">Comisaría Interviniente:</div><div class="legajo-value">${d.dependencia}</div></div>
                        <div class="legajo-row"><div class="legajo-label">Fecha de Detención:</div><div class="legajo-value"><strong>${fechaFormat}</strong></div></div>
                        <div class="legajo-row"><div class="legajo-label">Carátula / Delito:</div><div class="legajo-value"><strong>${d.delito}</strong></div></div>
                        <div class="legajo-row"><div class="legajo-label">Modalidad:</div><div class="legajo-value">${d.modalidad}</div></div>
                        <div class="legajo-row"><div class="legajo-label">U.F.I.J. Interviniente:</div><div class="legajo-value">${d.ufij}</div></div>
                        <div class="legajo-row"><div class="legajo-label">Juzgado Garantías:</div><div class="legajo-value">${d.juzgado}</div></div>
                        <div class="legajo-row"><div class="legajo-label">Depto. Judicial:</div><div class="legajo-value">${d.depto_judicial}</div></div>
                        <div class="legajo-row"><div class="legajo-label">Causa Nro (I.P.P.):</div><div class="legajo-value"><strong>${d.causa_nro}</strong></div></div>
                        <div class="legajo-row"><div class="legajo-label">Víctima:</div><div class="legajo-value">${d.victima}</div></div>
                        <div class="legajo-row"><div class="legajo-label">Prontuario Nro:</div><div class="legajo-value">${d.prontuario}</div></div>
                        <div class="legajo-row" style="background-color: #f0f0f0; margin-top: 5px;"><div class="legajo-label">Fecha Egreso (Libertad/Remisión):</div><div class="legajo-value"><strong>${d.fecha_libertad ? d.fecha_libertad.split('-').reverse().join('/') : '-'}</strong></div></div>
                        <div class="legajo-row" style="background-color: #f0f0f0;"><div class="legajo-label">Destino de Egreso:</div><div class="legajo-value"><strong>${d.destino_remision || '-'}</strong></div></div>
                    </div>
                </div>
            </div>

            <div class="legajo-section">
                <div class="legajo-section-title">Datos Personales del Detenido</div>
                <div class="legajo-row"><div class="legajo-label">Apellidos Completos:</div><div class="legajo-value"><strong>${d.apellidos}</strong></div></div>
                <div class="legajo-row"><div class="legajo-label">Nombres Completos:</div><div class="legajo-value"><strong>${d.nombres}</strong></div></div>
                <div class="legajo-row"><div class="legajo-label">Apodo / Alias:</div><div class="legajo-value">${d.alias}</div></div>
                <div class="legajo-row"><div class="legajo-label">Documento de Identidad:</div><div class="legajo-value"><strong>D.N.I. ${d.dni}</strong></div></div>
                <div class="legajo-row"><div class="legajo-label">Nacionalidad:</div><div class="legajo-value">${d.nacionalidad}</div></div>
                <div class="legajo-row"><div class="legajo-label">Fecha de Nacimiento/Edad:</div><div class="legajo-value">${d.nacimiento}</div></div>
                <div class="legajo-row"><div class="legajo-label">Domicilio:</div><div class="legajo-value">${d.domicilio}</div></div>
                <div class="legajo-row"><div class="legajo-label">Estado Civil:</div><div class="legajo-value">${d.estado_civil}</div></div>
                <div class="legajo-row"><div class="legajo-label">Instrucción Educativa:</div><div class="legajo-value">${d.instruccion}</div></div>
                <div class="legajo-row"><div class="legajo-label">Profesión u Ocupación:</div><div class="legajo-value">${d.profesion}</div></div>
                <div class="legajo-row"><div class="legajo-label">Hijo de (Padre):</div><div class="legajo-value">${d.padre}</div></div>
                <div class="legajo-row"><div class="legajo-label">Y de (Madre):</div><div class="legajo-value">${d.madre}</div></div>
            </div>

            <div class="legajo-section">
                <div class="legajo-section-title">Características Físicas y Morfológicas</div>
                <div class="legajo-row"><div class="legajo-label">Estatura:</div><div class="legajo-value">${d.estatura}</div></div>
                <div class="legajo-row"><div class="legajo-label">Contextura (Aspecto):</div><div class="legajo-value">${d.contextura}</div></div>
                <div class="legajo-row"><div class="legajo-label">Color de Cutis:</div><div class="legajo-value">${d.cutis}</div></div>
                <div class="legajo-row"><div class="legajo-label">Color de Cabello / Barba:</div><div class="legajo-value">Cabello: ${d.cabello} - Barba: ${d.barba}</div></div>
                <div class="legajo-row"><div class="legajo-label">Señas particulares:</div><div class="legajo-value">${d.senas}</div></div>
            </div>
            
            <div class="signatures">
                <div class="signature-line">Firma y Aclaración<br>del Detenido/Identificado</div>
                <div class="signature-line">SELLO Y FIRMA<br>Instructor / Funcionario Policial</div>
            </div>
        </div>
    `;

    modal.classList.add('active');
}

function closePrintModal() {
    document.getElementById('printModal').classList.remove('active');
}

// Utilidad Toast
function showToast(message, isError = false) {
    const t = document.getElementById('toast');
    t.innerText = message;
    if(isError) t.classList.add('error'); else t.classList.remove('error');
    
    t.classList.add('show');
    setTimeout(() => {
        t.classList.remove('show');
    }, 3000);
}

// Backups Exportar e Importar (Ahora al Servidor Central)
function exportData() {
    const dataStr = JSON.stringify(detainees, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    const dateStr = new Date().toISOString().split('T')[0];
    a.download = `bd_detenidos_central_lujan_${dateStr}.json`;
    a.href = url;
    a.click();
    
    URL.revokeObjectURL(url);
    showToast('Base de datos exportada con éxito');
}

function importData() {
    const fileInput = document.getElementById('importFile');
    if (!fileInput.files.length) {
        showToast('Debe seleccionar un archivo .json primero', true);
        return;
    }

    const file = fileInput.files[0];
    const reader = new FileReader();

    reader.onload = async function(e) {
        try {
            const importedData = JSON.parse(e.target.result);
            if (Array.isArray(importedData)) {
                if (confirm(`Atención: Va a reemplazar toda la base del SERVIDOR CENTRAL con ${importedData.length} registros del archivo. ¿Continuar?`)) {
                    const res = await fetch('/api/detainees/import', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(importedData)
                    });
                    
                    if (res.ok) {
                        showToast('Base de datos central reemplazada exitosamente');
                        fileInput.value = ''; 
                        await loadData();
                        goHome();
                    } else {
                        showToast('Error en el servidor al importar', true);
                    }
                }
            } else {
                showToast('El archivo no tiene el formato correcto.', true);
            }
        } catch (err) {
            showToast('Error al leer o enviar el archivo JSON.', true);
        }
    };
    reader.readAsText(file);
}
