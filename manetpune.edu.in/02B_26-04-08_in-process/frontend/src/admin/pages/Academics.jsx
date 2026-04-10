import React from 'react';
import SectionCard from '../components/SectionCard';
import '../styles/sections.css';

const academicsSections = [
  {
    title: 'Faculty Info',
    description:
      'Manage faculty listing, designations, qualifications, and profile photographs.',
    filePath:
      'client/src/page_content/academics_section/faculty_info/FacultyInfo.jsx',
    tag: 'Academics',
  },
  {
    title: 'Academic Calendar',
    description:
      'Control academic timelines, holidays, examination windows, and activity schedules.',
    filePath:
      'client/src/page_content/academics_section/academic_calendar/AcademicCalendar.jsx',
    tag: 'Calendar',
  },
];

const Academics = () => {
  return (
    <div>
      <div className="page-heading">
        <h1>Academics Content</h1>
        <p>
          Quick access to the core academic sections powering the public
          website.
        </p>
      </div>

      <div className="section-grid">
        {academicsSections.map((section) => (
          <SectionCard key={section.title} {...section} />
        ))}
      </div>
    </div>
  );
};

export default Academics;

