import React from "react";

const AlumniRegistration = () => {
    return (
        <div>
            <h1 className="title">Alumni Registration Form </h1>
            <hr />
            <div className="page-content-container" id="page-links">
                <p>Click here to fill the Alumni Registration Form :</p>

                <button onClick={() => window.location.href = "https://docs.google.com/forms/d/e/1FAIpQLSeMFd7XDa2g0p6LV1eTqPFffoC2Xhsb-ucLID4RRpZbM7eFvQ/viewform?pli=1"}>
                    Click Here
                </button>
            </div>
        </div>
    );
};

export default AlumniRegistration;