import React from "react";
import "./manet_legacy.css";

const ManetLegacy = () => {
  const cards = [
    {
      img: "/assets/images/icons/crown.webp",
      title: "A1",
      subtitle: "CIP Grade Outstanding",
    },
    {
      img: "/assets/images/icons/calendar.webp",
      title: "25",
      subtitle: "Glorious Years",
    },
    {
      img: "/assets/images/icons/people.webp",
      title: "30+",
      subtitle: "Recruiters On Board",
    },
    {
      img: "/assets/images/icons/suitcase.webp",
      title: "100%",
      subtitle: "Placement Assistance",
    },
    {
      img: "/assets/images/icons/students.webp",
      title: "3500+",
      subtitle: "Benefited Alumini",
    },
  ];

  return (
    <>
      <div className="legacy">
        <h1 className="title">25 Years Of Legacy In Maritime Education</h1>
        <h2 className="subtitle">A Institute Of Life Transformation</h2>

        <div className="legacy-container">
          {cards.map((card, index) => (
            <div className="legacy-card" key={index}>
              <div className="legacy-icon">
                <div className="circle-border"></div>
                <div className="circle-content">
                  <img src={card.img} alt={card.title} />
                  <span className="title" id="legacy-title">{card.title}</span>
                </div>
              </div>

              {/* <h1 className="title" id="legacy-title">
                {card.title}
              </h1> */}
              <h2 className="legacy-subtitle">{card.subtitle}</h2>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};
export default ManetLegacy;
