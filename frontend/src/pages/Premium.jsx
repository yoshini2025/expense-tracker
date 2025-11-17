import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";

export default function Premium() {
  const navigate = useNavigate();
  const location = useLocation();
  const type = new URLSearchParams(location.search).get("type");

  const handleActivate = () => {
    if (type === "edit") {
      localStorage.setItem("isEditPremium", "true");
      alert("Edit Premium Activated! You can now edit expenses.");
    } else if (type === "delete") {
      localStorage.setItem("isDeletePremium", "true");
      alert(" Delete Premium Activated! You can now delete expenses.");
    } else {
      alert("Invalid premium type.");
    }
    navigate("/");
  };

  return (
    <div className="container text-center mt-5">
      <h2>
        {type === "edit"
          ? "Upgrade to Edit Premium "
          : type === "delete"
          ? "Upgrade to Delete Premium "
          : "Premium Upgrade"}
      </h2>
      <p className="mt-3">
        {type === "edit"
          ? "Unlock Edit access for your expenses."
          : type === "delete"
          ? "Unlock Delete access for your expenses."
          : "Select a valid premium option."}
      </p>
      <button className="btn btn-warning mt-3" onClick={handleActivate}>
        Pay ₹299 to Activate
      </button>
    </div>
  );
}
