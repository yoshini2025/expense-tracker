import React from "react";
import "bootstrap/dist/css/bootstrap.min.css";

export default function Footer() {
  return (
    <footer className="bg-light text-center text-muted py-3 mt-5 border-top">
      &copy; {new Date().getFullYear()} Expense Tracker. All rights reserved.
    </footer>
  );
}
