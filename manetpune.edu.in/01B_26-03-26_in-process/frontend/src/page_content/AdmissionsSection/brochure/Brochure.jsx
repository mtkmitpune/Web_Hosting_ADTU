import React, { useState } from "react";
import "../../page_content.css";

const Brochure = () => {
  return (
    <div>
      <h1 className="title">Admission Brochure</h1>
      <hr />
      <div className="page-content-container" id="page-links">
        <p>Click here to download Admission Brochure 2025-26</p>
        <button >Download PDF</button>
      </div>
    </div>
  );
};

export default Brochure;
