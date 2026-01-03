
import type { ResumeData, Template, Experience, Education, Project } from '@/lib/types';
import { Mail, Phone, MapPin } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import React from 'react';

interface ResumePreviewProps {
  data: ResumeData;
  template: Template;
}

// --- Page Layout Component ---
interface PageProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

const Page = React.forwardRef<HTMLDivElement, PageProps>(({ children, className, style }, ref) => {
  const pageStyles: React.CSSProperties = {
    width: '210mm',
    height: '297mm',
    padding: '24mm 20mm',
    boxSizing: 'border-box',
    overflow: 'hidden',
    pageBreakAfter: 'always',
    ...style,
  };

  return (
    <div ref={ref} style={pageStyles} className={cn("bg-white shadow-lg print:shadow-none print:rounded-none", className)}>
      {children}
    </div>
  );
});
Page.displayName = "Page";


// --- Template Styles ---
const templates = {
    classic: {
      container: "text-gray-800",
      header: "text-center border-b-2 border-gray-200 pb-6 mb-6",
      headerName: "text-5xl font-bold text-primary font-headline",
      contactInfo: "flex justify-center items-center gap-x-6 gap-y-2 mt-4 text-sm text-gray-600 flex-wrap",
      sectionTitle: "text-xl font-bold text-primary border-b border-gray-200 pb-2 mb-4 font-headline",
      sectionContent: "text-gray-700 leading-relaxed text-sm",
      jobTitle: "text-base font-semibold",
      company: "text-sm font-medium text-gray-700",
      date: "text-xs text-gray-500",
      descriptionList: "mt-2 list-disc list-inside text-gray-600 space-y-1 text-sm",
      skillTag: "bg-secondary text-secondary-foreground rounded-full px-3 py-1 text-xs",
    },
    modern: {
      container: "bg-gray-50 text-gray-900",
      header: "text-left bg-primary text-primary-foreground p-8 mb-8 -mx-[20mm] -mt-[24mm]",
      headerName: "text-4xl font-bold font-headline",
      contactInfo: "flex items-center gap-x-6 gap-y-2 mt-3 text-sm text-primary-foreground/90 flex-wrap",
      sectionTitle: "text-lg font-bold uppercase tracking-wider text-primary/80 border-b-2 border-primary/20 pb-1 mb-4 font-headline",
      sectionContent: "text-gray-800 text-sm",
      jobTitle: "text-base font-semibold text-gray-800",
      company: "text-sm font-medium text-primary",
      date: "text-xs text-gray-500",
      descriptionList: "mt-2 text-gray-700 space-y-1 text-sm pl-4",
      skillTag: "bg-primary/10 text-primary rounded-md px-2.5 py-0.5 text-xs font-medium",
    },
     'corporate-blue': {
      container: "bg-white text-gray-800 font-body",
      mainColumn: "w-[65%] pr-[10mm] box-border",
      sidebarColumn: "w-[35%] box-border bg-slate-800 text-white -m-[24mm_20mm] p-[24mm_20mm] -mr-[20mm]",
      headerName: "text-4xl font-bold text-slate-800 font-headline",
      jobTitlePreview: "text-lg text-slate-600",
      sectionTitle: "text-lg font-bold text-slate-800 uppercase tracking-wider mb-2",
      sidebarSectionTitle: "text-lg font-bold uppercase tracking-wider mb-4 text-white",
      jobTitle: "font-semibold text-slate-700",
      company: "text-sm text-slate-600",
      date: "text-xs text-slate-500",
      descriptionList: "mt-1 list-disc list-inside text-sm text-slate-600 space-y-1",
      contactLink: "flex items-center gap-3 hover:opacity-80 transition-opacity",
      skillList: "list-disc list-inside text-sm space-y-1 text-white",
    },
    // Add other templates here...
};

type PageContent = {
    experience: Experience[];
    education: Education[];
    projects: Project[];
    skills?: boolean;
};

export function ResumePreview({ data, template = 'classic' }: ResumePreviewProps) {
  const { personalInfo, experience, education, projects, skills } = data;
  const t = templates[template as keyof typeof templates] || templates.classic;

  const MAX_PAGES = 4;
  const pages: PageContent[] = Array.from({ length: MAX_PAGES }, () => ({
    experience: [],
    education: [],
    projects: [],
  }));

  // Simplified content distribution logic. A real implementation would need to measure element heights.
  // Page 1 gets the first 1-2 experiences.
  let expIndex = 0;
  if (experience[expIndex]) {
    pages[0].experience.push(experience[expIndex]);
    expIndex++;
  }
   if (experience[expIndex]) {
    pages[0].experience.push(experience[expIndex]);
    expIndex++;
  }

  let currentPageIndex = 1;

  // Distribute remaining experience
  while (expIndex < experience.length && currentPageIndex < MAX_PAGES) {
    pages[currentPageIndex].experience.push(experience[expIndex]);
    expIndex++;
    // Simple logic: move to next page after 2 more experiences
    if (pages[currentPageIndex].experience.length >= 3) {
      currentPageIndex++;
    }
  }

  // Distribute education
  let eduIndex = 0;
  while(eduIndex < education.length && currentPageIndex < MAX_PAGES) {
     if (pages[currentPageIndex-1].experience.length > 0 && currentPageIndex > 1) {
        currentPageIndex++;
     }
     if(currentPageIndex >= MAX_PAGES) break;

    pages[currentPageIndex].education.push(education[eduIndex]);
    eduIndex++;
  }

  // Distribute projects
  let projIndex = 0;
  while(projIndex < projects.length && currentPageIndex < MAX_PAGES) {
      if (pages[currentPageIndex-1].education.length > 0 && currentPageIndex > 1) {
        currentPageIndex++;
     }
      if(currentPageIndex >= MAX_PAGES) break;
    pages[currentPageIndex].projects.push(projects[projIndex]);
    projIndex++;
  }

  // Assign skills to the last page with content or page 2
  const lastContentPage = pages.findLastIndex(p => p.experience.length > 0 || p.education.length > 0 || p.projects.length > 0);
  if(lastContentPage !== -1 && lastContentPage < MAX_PAGES) {
    pages[lastContentPage].skills = true;
  } else if (pages.length > 1) {
     pages[1].skills = true;
  } else {
     pages[0].skills = true;
  }

  // Filter out empty pages for rendering
  const pagesToRender = pages.filter(p => p.experience.length > 0 || p.education.length > 0 || p.projects.length > 0 || p.skills);
   if (pagesToRender.length === 0) { // Always render at least one page
    pagesToRender.push(pages[0]);
  }


  const renderExperience = (exp: Experience) => (
    <div key={exp.id}>
      <div className="flex justify-between items-baseline">
        <h3 className={cn(t.jobTitle)}>{exp.jobTitle}</h3>
        <p className={cn(t.date)}>{exp.startDate} - {exp.endDate}</p>
      </div>
      <p className={cn(t.company)}>{exp.company}</p>
      {exp.description && <ul className={cn(t.descriptionList)}>
        {exp.description.split('\n').map((line, index) => line.trim() && <li key={index}>{line.replace(/^- /, '')}</li>)}
      </ul>}
    </div>
  );
  
  const renderEducation = (edu: Education) => (
     <div key={edu.id}>
        <div className="flex justify-between items-baseline">
          <h3 className={cn(t.jobTitle as string)}>{edu.institution}</h3>
          <p className={cn(t.date as string)}>{edu.graduationDate}</p>
        </div>
        <p className={cn(t.company as string)}>{edu.degree}</p>
      </div>
  );
  
  const renderProjects = (proj: Project) => (
      <div key={proj.id}>
        <h3 className={cn(t.jobTitle as string)}>{proj.name}</h3>
        {proj.description && <p className={cn(t.sectionContent as string, "mt-1")}>{proj.description}</p>}
      </div>
  );

  const renderSkills = () => (
     <div className={cn("leading-relaxed flex flex-wrap gap-2", t.sectionContent)}>
        {skills.content.split(',').map((skill, index) => skill.trim() && (
            <span key={index} className={cn(t.skillTag as string)}>
                {skill.trim()}
            </span>
        ))}
      </div>
  );


  if (template === 'corporate-blue') {
     const corpT = templates['corporate-blue'];
    return (
      <div className="space-y-4 print:space-y-0 font-body">
        {/* --- PAGE 1 --- */}
        <Page className={corpT.container}>
          <div className="flex h-full">
            <main className={corpT.mainColumn}>
              <header className="flex items-center mb-8">
                <Avatar className="h-24 w-24 mr-6">
                  <AvatarImage src={personalInfo.avatarUrl || 'https://picsum.photos/seed/1/200/200'} alt={personalInfo.name} />
                  <AvatarFallback>{personalInfo.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                  <h1 className={corpT.headerName}>{personalInfo.name}</h1>
                  <p className={corpT.jobTitlePreview}>{personalInfo.jobTitle}</p>
                </div>
              </header>

              {personalInfo.summary && <section id="summary" className="mb-6">
                <h2 className={corpT.sectionTitle}>Profile</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{personalInfo.summary}</p>
              </section>}
              
              {pagesToRender[0].experience.length > 0 && <section id="experience-p1" className="mb-6">
                  <h2 className={corpT.sectionTitle}>Experience</h2>
                  <div className="space-y-4">
                    {pagesToRender[0].experience.map(renderExperience)}
                  </div>
              </section>}

            </main>
            <aside className={corpT.sidebarColumn}>
              <section id="contact" className="mb-8">
                <h2 className={corpT.sidebarSectionTitle}>Details</h2>
                <div className="space-y-3 text-sm">
                  {personalInfo.email && <a href={`mailto:${personalInfo.email}`} className={corpT.contactLink}>
                    <Mail className="w-4 h-4" /> <span className="break-all">{personalInfo.email}</span>
                  </a>}
                  {personalInfo.phone && <a href={`tel:${personalInfo.phone}`} className={corpT.contactLink}>
                    <Phone className="w-4 h-4" /> <span>{personalInfo.phone}</span>
                  </a>}
                  {personalInfo.address && <p className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 mt-1 shrink-0" /> <span>{personalInfo.address}</span>
                  </p>}
                </div>
              </section>
              {pagesToRender[0].skills && (
                <section id="skills-p1">
                   <h2 className={corpT.sidebarSectionTitle}>Skills</h2>
                   <ul className={corpT.skillList}>
                    {skills.content.split(',').map((skill, i) => skill.trim() && <li key={i}>{skill.trim()}</li>)}
                   </ul>
                </section>
              )}
            </aside>
          </div>
        </Page>
        
        {/* --- DYNAMIC PAGES 2-4 --- */}
        {pagesToRender.slice(1).map((page, pageIndex) => (
            <Page key={pageIndex + 2} className={corpT.container}>
                 <div className="flex h-full">
                    <main className={corpT.mainColumn}>
                       {page.experience.length > 0 && <section id={`experience-p${pageIndex+2}`} className="mb-6">
                          <h2 className={corpT.sectionTitle}>Experience (Continued)</h2>
                          <div className="space-y-4">{page.experience.map(renderExperience)}</div>
                      </section>}
                       {page.education.length > 0 && <section id={`education-p${pageIndex+2}`} className="mb-6">
                          <h2 className={corpT.sectionTitle}>Education</h2>
                          <div className="space-y-4">{page.education.map(renderEducation)}</div>
                      </section>}
                       {page.projects.length > 0 && <section id={`projects-p${pageIndex+2}`} className="mb-6">
                          <h2 className={corpT.sectionTitle}>Projects</h2>
                          <div className="space-y-4">{page.projects.map(renderProjects)}</div>
                      </section>}
                    </main>
                    <aside className={corpT.sidebarColumn}>
                         {page.skills && (
                            <section id={`skills-p${pageIndex+2}`}>
                               <h2 className={corpT.sidebarSectionTitle}>Skills</h2>
                               <ul className={corpT.skillList}>
                                {skills.content.split(',').map((skill, i) => skill.trim() && <li key={i}>{skill.trim()}</li>)}
                               </ul>
                            </section>
                          )}
                    </aside>
                </div>
            </Page>
        ))}

      </div>
    );
  }

  // --- SINGLE COLUMN TEMPLATE LOGIC ---
  return (
    <div className="space-y-4 print:space-y-0 font-body">
      <Page className={t.container}>
          <header className={cn(t.header, 'break-words')}>
              <h1 className={t.headerName}>{personalInfo.name}</h1>
              <div className={t.contactInfo}>
              {personalInfo.email && <a href={`mailto:${personalInfo.email}`} className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                  <Mail className="w-4 h-4" /><span>{personalInfo.email}</span></a>}
              {personalInfo.phone && <a href={`tel:${personalInfo.phone}`} className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                  <Phone className="w-4 h-4" /><span>{personalInfo.phone}</span></a>}
              {personalInfo.address && <p className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" /><span>{personalInfo.address}</span></p>}
              </div>
          </header>
          <main className="break-words">
              {personalInfo.summary && <section id="summary" className="mb-8">
                <h2 className={t.sectionTitle}>Summary</h2>
                <p className={t.sectionContent}>{personalInfo.summary}</p>
              </section>}
              {pagesToRender[0].experience.length > 0 && <section id="experience-p1" className="mb-8">
                <h2 className={t.sectionTitle}>Work Experience</h2>
                <div className="space-y-6">{pagesToRender[0].experience.map(renderExperience)}</div>
              </section>}
          </main>
      </Page>
      {pagesToRender.slice(1).map((page, pageIndex) => (
        <Page key={pageIndex + 2} className={t.container}>
            <main className="break-words">
                {page.experience.length > 0 && <section id={`experience-p${pageIndex+2}`} className="mb-8">
                  <h2 className={t.sectionTitle}>Work Experience (Continued)</h2>
                  <div className="space-y-6">{page.experience.map(renderExperience)}</div>
                </section>}
                {page.education.length > 0 && <section id={`education-p${pageIndex+2}`} className="mb-8">
                  <h2 className={t.sectionTitle}>Education</h2>
                  <div className="space-y-4">{page.education.map(renderEducation)}</div>
                </section>}
                {page.projects.length > 0 && <section id={`projects-p${pageIndex+2}`} className="mb-8">
                  <h2 className={t.sectionTitle}>Projects</h2>
                  <div className="space-y-6">{page.projects.map(renderProjects)}</div>
                </section>}
                {page.skills && <section id={`skills-p${pageIndex+2}`}>
                    <h2 className={t.sectionTitle}>Skills</h2>
                    {renderSkills()}
                </section>}
            </main>
        </Page>
      ))}
    </div>
  );
}
