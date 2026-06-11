import { useForm } from "react-hook-form";
import Swal from "sweetalert2";
import axios from "axios";

export const FormDespacho = ({ venta, onClose }) => {
  const { register, handleSubmit } = useForm();

  const onSubmit = async (data) => {
    console.log("onSubmit ejecutado");
    
    // Objeto con los datos que se guardarán en el microservicio de Despachos
    const jsonData = {
      fechaDespacho: data.fechaDespacho,
      patenteCamion: data.patenteCamion,
      intento: 0,
      entregado: false,
      idCompra: venta.idVenta || venta.id_venta,
      direccionCompra: venta.direccionCompra || venta.direccion_compra,
      valorCompra: venta.valorCompra || venta.valor_compra,
    };

    // Objeto para actualizar el estado en el microservicio de Ventas
    const jsonDataSales = {
      despachoGenerado: true,
    };

    console.log("Datos que se enviarán al formulario:", jsonData);

    try {
      // 1. ACTUALIZACIÓN (PUT): Cambiamos la IP vieja por la ruta unificada de Nginx
      await axios.put(
        `/ventas/api/v1/ventas/${venta.idVenta || venta.id_venta}`,
        jsonDataSales,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          }
        }
      );
      
      // 2. CREACIÓN (POST): Cambiamos la IP '192.168.320' vieja por la ruta unificada de Nginx
      await axios.post("/despachos/api/v1/despachos", jsonData, {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });

      // Alerta de Éxito nativa del sistema
      Swal.fire({
        title: "Despacho registrado 🛻!",
        text: "El despacho ha sido generado con éxito en la base de datos",
        icon: "success",
        confirmButtonText: "Aceptar",
      });
      
    } catch (error) {
      console.error("Error crítico en la solicitud del CRUD:", error);
      Swal.fire({
        title: "Error de conexión ❌",
        text: "No se pudo comunicar con los microservicios de Docker a través de Nginx.",
        icon: "error",
        confirmButtonText: "Revisar",
      });
    }
    
    onClose(); // Cierra el modal y refresca la tabla automáticamente
  };

  return (
    <>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col justify-center text-center px-24 text-xl"
      >
        <div className="mx-auto text-3xl font-bold mb-10 text-teal-600">
          Ingreso de orden de despacho
        </div>
        <div className="mb-5">
          <label className="block font-bold mb-2">Fecha de despacho</label>
          <input
            type="date"
            placeholder="Ingresa fecha de despacho"
            className="border border-gray-300 rounded-lg block w-full p-1"
            {...register("fechaDespacho", { required: true })}
          />
        </div>
        <div className="mb-5">
          <label className="block font-bold mb-2">Patente de camión</label>
          <input
            type="text"
            placeholder="Elige patente de camión"
            className="border border-gray-300 rounded-lg block w-full p-1"
            {...register("patenteCamion", { required: true })}
          />
        </div>
        <div className="mb-5">
          <label className="block font-bold mb-2">
            Orden de compra asociado
          </label>
          <input
            type="number"
            disabled={true}
            value={venta.idVenta || venta.id_venta || ""}
            className="border border-gray-300 rounded-lg block w-full text-slate-400 p-1"
          />
        </div>
        <div className="mb-5">
          <label className="block font-bold mb-2">Dirección de entrega</label>
          <input
            type="text"
            disabled={true}
            value={venta.direccionCompra || venta.direccion_compra || ""}
            className="border border-gray-300 rounded-lg block w-full text-slate-400 p-1"
          />
        </div>
        <div className="mb-5">
          <label className="block font-bold mb-2">Valor de compra</label>
          <input
            type="number"
            value={venta.valorCompra || venta.valor_compra || ""}
            className="border border-gray-300 rounded-lg block w-full text-slate-400 p-1"
            disabled={true}
          />
        </div>

        <button
          className="py-6 px-14 rounded-lg bg-teal-600 text-white font-bold mb-14 hover:bg-teal-700 transition-colors cursor-pointer"
          type="submit"
        >
          Asignar despacho
        </button>
      </form>
    </>
  );
};