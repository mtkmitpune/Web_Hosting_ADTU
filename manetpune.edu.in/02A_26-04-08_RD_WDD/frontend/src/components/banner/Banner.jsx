import React, { useEffect, useState, useRef } from "react";
import { SocialIcon } from "react-social-icons";
import { FaQuestion } from "react-icons/fa6";
import { Volume2, VolumeX } from "lucide-react";
import { Link } from "react-router-dom";
// import socialIconsData from "../reuseable_comp/socialIconsData";
import EnquiryForm from "../../page_content/enquiry_form/EnquiryForm";
import { useNavigate } from "react-router-dom";
import "./banner.css";

const Banner = () => {

  const navigate = useNavigate();
  const [current, setCurrent] = useState(0);
  const [showEnquiryForm, setShowEnquiryForm] = useState(false);

  const whatsapp = [
    {
      url: "https://api.whatsapp.com/send/?phone=918308010405&text&type=phone_number&app_absent=0",
      network: "whatsapp",
      bgColor: "#25D366",
    }]

  useEffect(() => {
    // Dynamically set links from whatsapp array
    setCurrent(whatsapp);
  }, []);


  // useEffect(() => {
  //   const interval = setInterval(() => {
  //     setCurrent((prev) => (prev + 1) % socialIconsData.length);
  //   }, 3000); 
  //   return () => clearInterval(interval);
  // }, [socialIconsData.length]);



  // const { url, network, bgColor } = socialIconsData[current];

  const videoRef = useRef(null);
  const [isMuted, setIsMuted] = useState(true);
  const [videoSrc, setVideoSrc] = useState("");

  const toggleMute = () => {
    const video = videoRef.current;
    video.muted = !video.muted;
    setIsMuted(video.muted);
  };

  useEffect(() => {
    const handleResize = () => {
      // if screen width <= 768px, use mobile video
      if (window.innerWidth <= 480) {
        setVideoSrc("/assets/video/MANET Film For Mobile.mp4");
      } else {
        setVideoSrc(
          "/assets/video/MANET Film For Website 2026  1897-577_ Without Logo.mp4",
        );
      }
    };

    handleResize(); // initial check
    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className="banner">
      {/* Section 1 */}
      <section className="bnr-video">
        <div className="bnr-video-container">
          <video
            ref={videoRef}
            autoPlay
            loop
            muted={isMuted}
            playsInline
            className="bnr-video"
          >
            <source src={videoSrc} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
          {/*SOUND ICON BUTTON */}
          <button onClick={toggleMute} className="volume-btn">
            {isMuted ? (
              <VolumeX size={25} color="#fff" />
            ) : (
              <Volume2 size={25} color="#fff" />
            )}
          </button>

          {/* Overlay Items */}
          <div className="bnr-overlay">
            <div className="bnr-enquiry">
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

              <div className="social-icons">
                {Array.isArray(current) && current.map((link, index) => (
                  <SocialIcon
                    key={index}
                    className="bnr-social-icons fade-in"
                    url={link.url}
                    network={link.network}
                    bgColor={link.bgColor}
                  />
                ))}
                {/* FaQuestion icon below WhatsApp */}
                <div
                  className="fa-question-wrapper"
                  style={{ marginTop: "10px", cursor: "pointer" }}
                  onClick={() => navigate("/admissions/admission-faq")}
                >
                  <FaQuestion className="faq-icon"
                    onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.2)")}
                  />
                </div>
                {/* <SocialIcon
                  className="bnr-social-icons fade-in"
                  url={url}
                  network={network}
                  bgColor={bgColor}
                /> */}
              </div>
            </div>

            <div className="bnr-enquiry-social">  </div>

          </div>
        </div>
      </section>

      {/* Section 2 */}
      <section className="bnr-section-two">
        <h3 className="bnr-notice-title">Important Notice</h3>
        <marquee className="bnr-notice-text">
          Admissions are open for A.Y. 2026–27.
        </marquee>
        {/* <Link to="/admissions/admission-2026" className="marquee-btn">
          Apply Now
        </Link> */}
      </section>
    </div>
  );
};

export default Banner;
