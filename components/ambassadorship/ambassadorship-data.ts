export interface DepartmentRolesGroup {
  department: string;
  roles: string[];
}

export const AMBASSADORSHIP_DEPARTMENTS: DepartmentRolesGroup[] = [
  {
    department: 'Data & Research',
    roles: ['Business Researcher', 'Data Analyst'],
  },
  {
    department: 'Design',
    roles: ['Product Designer', 'Graphics Designer', 'UI/UX Writer'],
  },
  {
    department: 'Engineering',
    roles: [
      'AI Engineer',
      'Backend Engineer',
      'DevOps Engineer',
      'Front End Engineer',
      'Quality Assurance Engineer',
      'Software Tester',
    ],
  },
  {
    department: 'Finance, Legal & Operations',
    roles: ['Finance Officer', 'Legal Officer', 'Operations Manager'],
  },
  {
    department: 'Human Resources',
    roles: ['Human Resources Officer'],
  },
  {
    department: 'Marketing',
    roles: [
      'Community Manager',
      'Content Creator',
      'Content Writer',
      'Copywriter',
      'Digital Marketer',
      'Email Marketer',
      'Graphics Designer',
      'LinkedIn Marketing Strategist',
      'Performance Marketer',
      'Product Marketer',
      'SEO Specialist',
      'Social Media Manager',
      'Video Editor',
    ],
  },
  {
    department: 'Product Management',
    roles: ['Product Manager'],
  },
  {
    department: 'Project Management',
    roles: ['Project Manager'],
  },
];
