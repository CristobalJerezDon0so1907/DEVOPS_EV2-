import React from "react";
import Navbar from "./Layouts/Navbar.jsx";
import Footer from "./Layouts/Footer.jsx";
import { FormDespacho } from "./CrudAdmin/FormDespacho.jsx";
import { TableDespachos } from "./CrudAdmin/TableDespachos.jsx";

const CrudAdmin = () => {
  return (
    <div>
      <Navbar />
      <div style={{ padding: "20px" }}>
        <h2>Gestión de Despachos - InnovaTech</h2>
        <FormDespacho />
        <TableDespachos />
      </div>
      <Footer />
    </div>
  );
};

export default CrudAdmin;