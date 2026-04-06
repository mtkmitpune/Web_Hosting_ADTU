import React, { useState } from "react";
import "../../page_content.css";

const SampleCV = () => {
  return (
    <div>
      <h1 className="title">Sample CV</h1>
      <hr />
      <div className="page-content-container" id="page-links">
        <p>
          Click here to download the official CV format and start your
          application
        </p>
        <a
          href="https://docs.google.com/document/d/1wVjTBIRyIqyGWZ26j2m1sck8Hm3IENx6/edit"
          download
        >
          <button>Download PDF</button>
        </a>
      </div>
    </div>
  );
};

export default SampleCV;
