import { useState, useEffect } from "react";
import { Modal } from "./Modal";
import { FormDespacho } from "./FormDespacho";
import axios from "axios";

export const TableCompras = () => {
  const [ventas, setVentas] = useState([]);

  const compras = async () => {
    try {
      // Ruta unificada y limpia a través de Nginx
      const response = await axios.get("/ventas/api/v1/ventas", {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });
      console.log("Datos recibidos del backend:", response.data);
      setVentas(response.data);
    } catch (error) {
      console.error("Error al conectar con el backend de ventas:", error);
    }
  };

  // Cargar datos automáticamente al montar el componente
  useEffect(() => {
    compras();
  }, []);

  // Controladores del Modal flotante
  const [openModal, setOpenModal] = useState(false);
  const [ventaSeleccionada, setVentaSeleccionada] = useState(null);

  const handleAbrirModal = (venta) => {
    setVentaSeleccionada(venta);
    setOpenModal(true);
  };

  return (
    <>
      <section className="grid text-center grid-cols-12 mb-8">
        <div className="col-span-12 flex justify-center">
          <div className="col-span-10 p-2 bg-white border border-gray-200 rounded-lg shadow dark:bg-white h-full overflow-hidden">
            <table className="table-fixed w-full">
              <thead>
                <tr className="py-10 border-b border-gray-200">
                  <th className="pr-10 py-3 text-gray-700 font-bold">Orden de compra</th>
                  <th className="pr-10 py-3 text-gray-700 font-bold">Dirección</th>
                  <th className="pr-10 py-3 text-gray-700 font-bold">Fecha de compra</th>
                  <th className="pr-10 py-3 text-gray-700 font-bold">Valor total</th>
                  <th className="pr-10 py-3 text-gray-700 font-bold">Acción</th>
                </tr>
              </thead>
              <tbody>
                {ventas.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-10 text-gray-500 italic">
                      No hay órdenes de compra pendientes en la base de datos.
                    </td>
                  </tr>
                ) : (
                  ventas
                    .filter((venta) => !venta.despachoGenerado)
                    .map((venta) => (
                      <tr key={venta.idVenta} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                        <td className="pr-10 py-6 items-center text-gray-900 font-medium">
                          #{venta.idVenta}
                        </td>
                        <td className="pr-10 py-6 items-center text-gray-600">
                          {venta.direccionCompra}
                        </td>
                        <td className="pr-10 py-6 items-center text-gray-600">
                          {venta.fechaCompra}
                        </td>
                        <td className="pr-10 py-6 items-center text-emerald-600 font-semibold">
                          ${venta.valorCompra?.toLocaleString('es-CL')}
                        </td>
                        <td className="py-6">
                          <button
                            onClick={() => handleAbrirModal(venta)}
                            className="py-2 bg-orange-200 px-6 rounded-xl shadow-md hover:bg-orange-300 text-orange-900 font-semibold transition-all duration-300"
                          >
                            Generar Despacho
                          </button>
                        </td>
                      </tr>
                    ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <Modal
        onClose={() => {
          setOpenModal(false);
        }}
        open={openModal}
      >
        {ventaSeleccionada && (
          <FormDespacho
            venta={ventaSeleccionada}
            onClose={() => {
              setOpenModal(false);
              compras(); // Recarga la tabla automáticamente al cerrar el formulario
            }}
          />
        )}
      </Modal>
    </>
  );
};