import React from 'react';
import SectionCard from '../components/SectionCard';
import '../styles/sections.css';

const lifeSections = [
  {
    title: 'Campus Life FAQ',
    description:
      'Capture student-life related queries, rules, and day-to-day living information.',
    filePath:
      'client/src/page_content/LifeAtManetSection/campus_life_faq/CampusLifeFAQ.jsx',
    tag: 'Life @ Campus',
  },
];

const LifeAtCampus = () => {
  return (
    <div>
      <div className="page-heading">
        <h1>Life @ Campus</h1>
        <p>Manage communication around hostel life, activities, and conduct.</p>
      </div>

      <div className="section-grid">
        {lifeSections.map((section) => (
          <SectionCard key={section.title} {...section} />
        ))}
      </div>
    </div>
  );
};

export default LifeAtCampus;




























