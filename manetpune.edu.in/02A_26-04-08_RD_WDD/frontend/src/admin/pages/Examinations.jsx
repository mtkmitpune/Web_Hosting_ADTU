import React from 'react';
import SectionCard from '../components/SectionCard';
import '../styles/sections.css';

const examSections = [
  {
    title: 'Examination News & Updates',
    description:
      'Publish examination timetables, result announcements, and important notices.',
    filePath:
      'client/src/page_content/Examination_section/ExaminationNews.jsx',
    tag: 'Examinations',
  },
];

const Examinations = () => {
  return (
    <div>
      <div className="page-heading">
        <h1>Examinations Content</h1>
        <p>Plan and communicate all examination-related updates from here.</p>
      </div>

      <div className="section-grid">
        {examSections.map((section) => (
          <SectionCard key={section.title} {...section} />
        ))}
      </div>
    </div>
  );
};

export default Examinations;













