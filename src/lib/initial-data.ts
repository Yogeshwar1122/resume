
import type { ResumeData } from '@/lib/types';

const generateId = () => Math.random().toString(36).substr(2, 9);

export const initialResumeData: ResumeData = {
  personalInfo: {
    name: 'Jane Doe',
    email: 'jane.doe@email.com',
    phone: '(123) 456-7890',
    address: '123 Main St, Anytown, USA',
    summary:
      'Highly motivated and detail-oriented professional with 5+ years of experience in project management. Proven ability to lead cross-functional teams and deliver projects on time and within budget. Seeking to leverage my skills in a challenging new role.',
  },
  experience: [
    {
      id: generateId(),
      jobTitle: 'Senior Project Manager',
      company: 'Tech Solutions Inc.',
      startDate: 'Jan 2020',
      endDate: 'Present',
      description:
        '- Led a team of 10 engineers in the development of a new mobile application.\n- Managed project budgets and timelines, ensuring delivery within scope.\n- Coordinated with stakeholders to define project requirements and deliverables.',
    },
    {
      id: generateId(),
      jobTitle: 'Project Manager',
      company: 'Innovate Corp.',
      startDate: 'Jun 2017',
      endDate: 'Dec 2019',
      description:
        '- Assisted in the planning and execution of software development projects.\n- Tracked project progress and reported status to senior management.\n- Facilitated communication between development teams and clients.',
    },
  ],
  education: [
    {
      id: generateId(),
      institution: 'State University',
      degree: 'M.S. in Computer Science',
      graduationDate: 'May 2017',
    },
    {
      id: generateId(),
      institution: 'University of Example',
      degree: 'B.S. in Business Administration',
      graduationDate: 'May 2015',
    },
  ],
  projects: [
    {
      id: generateId(),
      name: 'Resume Builder AI',
      description: 'Developed a web application that uses AI to help users create professional resumes. Implemented features for editing, previewing, and exporting resumes.',
    },
  ],
  skills: {
    content: 'Project Management, Agile Methodologies, Scrum, JIRA, Confluence, Budget Management, Team Leadership, Communication',
    items: [],
  },
};
