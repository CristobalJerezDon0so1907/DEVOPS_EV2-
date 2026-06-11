import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

const VistaPanelControl = () => {
  const [despachos, setDespachos] = useState([]);
  
  const [idCompra, setIdCompra] = useState("");
  const [direccionCompra, setDireccionCompra] = useState("");
  const [patenteCamion, setPatenteCamion] = useState("");
  const [valorCompra, setValorCompra] = useState("");

  const API_URL = "http://localhost:8082/api/v1/despachos";

  // 1. CARGAR REGISTROS (GET)
  const cargarDespachos = async () => {
    try {
      const res = await fetch(API_URL, {
        method: "GET",
        mode: "cors",
        headers: {
          "Accept": "application/json",
          "Content-Type": "application/json"
        }
      });
      if (res.ok) {
        const data = await res.json();
        console.log("Datos recibidos del backend:", data); // Para revisar en la consola de Brave si es necesario
        setDespachos(Array.isArray(data) ? data : []);
      }
    } catch (e) {
      console.log("Error cargando datos del backend:", e);
    }
  };

  useEffect(() => {
    cargarDespachos();
  }, []);

  // 2. GUARDAR REGISTRO (POST)
  const handleGuardar = async (e) => {
    e.preventDefault();
    if (!idCompra || !direccionCompra || !patenteCamion || !valorCompra) {
      return alert("Completa todos los campos obligatorios");
    }
    
    const nuevoDespacho = {
      idCompra: Number(idCompra),
      direccionCompra: direccionCompra,
      patenteCamion: patenteCamion,
      valorCompra: Number(valorCompra),
      fechaDespacho: new Date().toISOString().split('T')[0],
      intento: 1,
      despachado: false
    };

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        mode: "cors",
        headers: { 
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify(nuevoDespacho)
      });
      
      if (res.ok) {
        alert("¡Despacho guardado exitosamente! 💾");
        setIdCompra(""); 
        setDireccionCompra(""); 
        setPatenteCamion("");
        setValorCompra("");
        cargarDespachos();
      } else {
        alert(`El backend respondió con un error código: ${res.status}`);
      }
    } catch (err) {
      console.error("Error capturado:", err);
      alert("Error al conectar con el backend local.");
    }
  };

  // 3. ELIMINAR REGISTRO (DELETE)
  const handleEliminar = async (idRealDB) => {
    if (!window.confirm(`¿Estás seguro de que deseas eliminar este despacho?`)) {
      return;
    }

    try {
      const res = await fetch(`${API_URL}/${idRealDB}`, {
        method: "DELETE",
        mode: "cors"
      });

      if (res.ok) {
        alert(`¡Despacho eliminado correctamente! 🗑️`);
        cargarDespachos(); 
      } else {
        alert(`No se pudo eliminar. Código: ${res.status}`);
      }
    } catch (err) {
      console.error("Error al eliminar:", err);
      alert("Error de conexión al intentar eliminar.");
    }
  };

  return (
    <div className="container-fluid min-vh-100 p-0 d-flex flex-column bg-light">
      {/* NAVBAR SUPERIOR */}
      <nav className="navbar navbar-dark bg-dark px-4 py-3 shadow-sm">
        <span className="navbar-brand mb-0 h1 d-flex align-items-center gap-2 fw-bold text-info">
          🌐 InnovaTech Logística
        </span>
        <span className="badge text-bg-success px-3 py-2">Cris_Duoc Conectado</span>
      </nav>

      {/* SUB-HEADER */}
      <div className="bg-white border-bottom py-3 px-4 shadow-sm">
        <h3 className="m-0 fw-bold text-dark">📊 Panel de Administración de Despachos</h3>
        <p className="text-muted m-0 small">Microservicios locales sincronizados correctamente en Docker.</p>
      </div>

      {/* CONTENIDO PRINCIPAL */}
      <div className="container-fluid px-4 py-4 flex-grow-1">
        <div className="row g-4">
          
          {/* FORMULARIO */}
          <div className="col-lg-4">
            <div className="card border-0 shadow-sm rounded-3">
              <div className="card-header bg-primary text-white fw-bold py-3">
                📥 Registrar Nuevo Envío
              </div>
              <div className="card-body p-4">
                <form onSubmit={handleGuardar}>
                  <div className="mb-3">
                    <label className="form-label fw-semibold text-secondary">ID de la Compra</label>
                    <input type="number" className="form-control bg-light" value={idCompra} onChange={e => setIdCompra(e.target.value)} placeholder="Ej. 1024" required />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold text-secondary">Dirección de Compra</label>
                    <input type="text" className="form-control bg-light" value={direccionCompra} onChange={e => setDireccionCompra(e.target.value)} placeholder="Pasaje las conchitas" required />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold text-secondary">Patente del Camión</label>
                    <input type="text" className="form-control bg-light" value={patenteCamion} onChange={e => setPatenteCamion(e.target.value)} placeholder="ABCD-12 o AB-CD-12" required />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold text-secondary">Valor de la Compra ($)</label>
                    <input type="number" className="form-control bg-light" value={valorCompra} onChange={e => setValorCompra(e.target.value)} placeholder="Ej. 25000" required />
                  </div>
                  <div className="d-grid mt-4">
                    <button type="submit" className="btn btn-success btn-lg fw-bold shadow-sm">💾 Guardar Despacho</button>
                  </div>
                </form>
              </div>
            </div>
          </div>

          {/* TABLA */}
          <div className="col-lg-8">
            <div className="card border-0 shadow-sm rounded-3">
              <div className="card-header bg-dark text-white fw-bold py-3 d-flex justify-content-between align-items-center">
                <span>📋 Registros en Base de Datos MySQL</span>
                <button className="btn btn-outline-info btn-sm fw-bold" onClick={cargarDespachos}>🔄 Refrescar</button>
              </div>
              <div className="card-body p-0">
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0">
                    <thead className="table-light text-secondary fw-semibold">
                      <tr>
                        <th className="px-4">N° Fila</th>
                        <th>ID Compra / Valor</th>
                        <th>Dirección / Camión</th>
                        <th>Estado</th>
                        <th className="text-center">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {despachos.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="text-center py-5 text-muted fw-medium">
                            📭 Base de datos vacía o lista para recibir el primer registro.
                          </td>
                        </tr>
                      ) : (
                        despachos.map((d, index) => {
                          // Tolerancia de mapeo automática: extrae la propiedad sin importar si viene en camelCase o snake_case
                          const currentId = d.idDespacho ?? d.id_despacho;
                          const currentIdCompra = d.idCompra ?? d.id_compra;
                          const currentValor = d.valorCompra ?? d.valor_compra;
                          const currentDireccion = d.direccionCompra ?? d.direccion_compra;
                          const currentPatente = d.patenteCamion ?? d.patente_camion;
                          const currentDespachado = d.despachado ?? d.despachado;

                          return (
                            <tr key={currentId ?? index}>
                              {/* ID Visual Autoincrementable que cambia solo al eliminar */}
                              <td className="px-4 fw-bold text-primary">#{index + 1}</td>
                              
                              {/* ID Compra y Valor */}
                              <td className="fw-semibold">
                                <div>Compra: #{currentIdCompra ?? "N/A"}</div>
                                <small className="text-success">${currentValor ?? "0"}</small>
                              </td>
                              
                              {/* Dirección y Camión asignado */}
                              <td>
                                <div>{currentDireccion ?? "Sin dirección"}</div>
                                <small className="text-muted">Patente: {currentPatente || "No asignada"}</small>
                              </td>
                              
                              {/* Estado */}
                              <td>
                                {currentDespachado ? (
                                  <span className="badge text-bg-success">🚚 ENVIADO</span>
                                ) : (
                                  <span className="badge text-bg-warning">⏳ PENDIENTE</span>
                                )}
                              </td>

                              {/* Botón de eliminar apuntando al ID real de la base de datos */}
                              <td className="text-center">
                                <button 
                                  className="btn btn-outline-danger btn-sm fw-bold px-3 shadow-sm rounded-2"
                                  onClick={() => handleEliminar(currentId)}
                                  disabled={!currentId}
                                >
                                  🗑️ Eliminar
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

const AppRoutes = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<VistaPanelControl />} />
      </Routes>
    </Router>
  );
};

export default AppRoutes;