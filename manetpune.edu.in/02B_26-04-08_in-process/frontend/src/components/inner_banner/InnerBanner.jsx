import React, { useState } from "react";
import "./inner_banner.css";
import { Link } from "react-router-dom";
import EnquiryForm from "../../page_content/enquiry_form/EnquiryForm";

const InnerBanner = ({ bgImage, title, subtitle }) => {
  const [showEnquiryForm, setShowEnquiryForm] = useState(false);
  return (
    <div className="inner-bnr" style={{ backgroundImage: `url(${bgImage})` }}>
      <div className="inner-bnr-overlay">
        <h2 className="inner-bnr-title">{title}</h2>
        {subtitle && <h3 className="inner-bnr-subtitle">{subtitle}</h3>}
        <div className="bnr-overlay">
          <div className="inner-bnr-enquiry">
            <Link to="/admissions/admission-2026" className="bnr-btn">
              Apply Now
            </Link>
            <div
              className="enquiry-button-container"
              onMouseEnter={() => setShowEnquiryForm(true)}
              onMouseLeave={() => setShowEnquiryForm(false)}
            >
              <button className="bnr-btn">Enquiry Now</button>
              {showEnquiryForm && (
                <div className="enquiry-form-slide">
                  <div className="form-header">
                    <h3>Quick Enquiry</h3>
                    <p>Get information about our courses</p>
                  </div>
                  <EnquiryForm isSticky={true} />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InnerBanner;
