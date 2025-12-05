import React, {useState, useEffect} from 'react';
import VisualAnalysis from './components/VisualAnalysis';
import ChecklistSection from './components/ChecklistSection';
import PhotoGallery from './components/PhotoGallery';
import ChatWidget from './components/ChatWidget';
import DocumentSection from './components/DocumentSection';
import LocationSection from './components/LocationSection';
import {generateExecutiveReport} from './services/geminiService';
import {saveReportData, loadReportData} from './services/reportService';
import {INITIAL_CHECKLIST, INITIAL_PHOTOS, INITIAL_DOCUMENTS, INITIAL_PROJECT_INFO} from './constants';
import {ChecklistItem, Photo, PropertyMetrics, PdfDocument, ProjectInfo} from './types';

import logoPropietas01 from './assets/logo/logo_propietas_01.svg';
import logoPropietas03 from './assets/logo/logo_propietas_03.svg';

const LogoHeader: React.FC<{className?: string}> = ({className}) => <img src={logoPropietas01} alt='Propietas logo header' className={className ?? 'h-12 w-auto'} />;
const LogoFooter: React.FC<{className?: string}> = ({className}) => <img src={logoPropietas03} alt='Propietas logo footer' className={className ?? 'h-12 w-auto'} />;

const App: React.FC = () => {
  // State
  const [projectInfo, setProjectInfo] = useState<ProjectInfo>(INITIAL_PROJECT_INFO);
  const [checklist, setChecklist] = useState<ChecklistItem[]>(INITIAL_CHECKLIST);
  const [photos, setPhotos] = useState<Photo[]>(INITIAL_PHOTOS);
  const [documents, setDocuments] = useState<PdfDocument[]>(INITIAL_DOCUMENTS);
  const [reportText, setReportText] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Load data from Firebase on mount
  useEffect(() => {
    const loadData = async () => {
      const data = await loadReportData();
      if (data) {
        if (data.projectInfo) setProjectInfo(data.projectInfo);
        if (data.checklist) setChecklist(data.checklist);
        if (data.photos) setPhotos(data.photos);
        if (data.documents) setDocuments(data.documents);
        if (data.generatedReport) setReportText(data.generatedReport);
      }
    };
    loadData();
  }, []);

  // Metrics constant for Abdala
  const metrics: PropertyMetrics = {
    totalArea: 695.04,
    coveredArea: 318.26,
    fos: 46,
    fot: 0.46,
  };

  // Handlers
  const handleSave = async () => {
    setIsSaving(true);
    try {
      await saveReportData(projectInfo, checklist, photos, documents, metrics, reportText);
      alert('Datos guardados correctamente en la nube.');
    } catch (e) {
      alert('Error al guardar los datos. Verifique su conexión.');
    } finally {
      setIsSaving(false);
    }
  };

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({behavior: 'smooth'});
      setIsMobileMenuOpen(false);
    }
  };

  const handleUpdateInfo = (updated: Partial<ProjectInfo>) => {
    setProjectInfo((prev) => ({...prev, ...updated}));
  };

  const handleUpdateChecklist = (id: string, updated: Partial<ChecklistItem>) => {
    setChecklist((prev) => prev.map((item) => (item.id === id ? {...item, ...updated} : item)));
  };

  const handleAddItem = (item: ChecklistItem) => {
    setChecklist((prev) => [...prev, item]);
  };

  const handleAddPhoto = (photo: Photo) => {
    setPhotos((prev) => [photo, ...prev]);
  };

  const handleAddDocument = (doc: PdfDocument) => {
    setDocuments((prev) => [doc, ...prev]);
  };

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    const text = await generateExecutiveReport(checklist, metrics);
    setReportText(text);
    setIsGenerating(false);
  };

  const navLinks = [
    {label: 'Inicio', id: 'home'},
    {label: 'Ubicación', id: 'location'},
    {label: 'Planos', id: 'documents'},
    {label: 'Análisis', id: 'analysis'},
    {label: 'Galería', id: 'gallery'},
    {label: 'Reporte', id: 'report'},
  ];

  return (
    <div className='min-h-screen flex flex-col font-sans text-gray-800 bg-[#f8f9fa]'>
      {/* Navbar */}
      <nav className='bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='flex justify-between h-20'>
            {/* Logo Area */}
            <div className='flex items-center'>
              <a href='https://www.ipropietas.com.ar' target='_blank' rel='noopener noreferrer' className='flex-shrink-0 flex items-center'>
                <LogoHeader className='h-12 w-auto' />
              </a>
              {/* Desktop Nav Links */}
              <div className='hidden md:ml-8 md:flex md:space-x-4'>
                {navLinks.map((link) => (
                  <button key={link.id} onClick={() => scrollToSection(link.id)} className='text-gray-500 hover:text-propietas-dark px-3 py-2 rounded-md text-sm font-medium transition-colors'>
                    {link.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Desktop Right Actions */}
            <div className='hidden md:flex items-center gap-4'>
              <button
                onClick={handleSave}
                disabled={isSaving}
                className='bg-propietas-light text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-cyan-600 transition-colors disabled:opacity-50 flex items-center gap-2 shadow-sm'
              >
                {isSaving ? <i className='ph ph-spinner animate-spin text-lg'></i> : <i className='ph ph-floppy-disk text-lg'></i>}
                Guardar
              </button>
              <div className='text-right border-l border-gray-200 pl-4 hidden lg:block'>
                <p className='text-xs font-bold text-propietas-dark uppercase tracking-wide'>{projectInfo.reference || 'REF'}</p>
                <p className='text-[10px] text-gray-500 truncate max-w-[150px]'>{projectInfo.location}</p>
              </div>
            </div>

            {/* Mobile Menu Button */}
            <div className='flex items-center md:hidden'>
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className='inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-propietas-light'
              >
                <span className='sr-only'>Abrir menú</span>
                {isMobileMenuOpen ? <i className='ph ph-x text-2xl'></i> : <i className='ph ph-list text-2xl'></i>}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        {isMobileMenuOpen && (
          <div className='md:hidden bg-white border-b border-gray-200 animate-fade-in-down absolute w-full z-50 shadow-lg'>
            <div className='px-2 pt-2 pb-3 space-y-1 sm:px-3'>
              {navLinks.map((link) => (
                <button
                  key={link.id}
                  onClick={() => scrollToSection(link.id)}
                  className='text-gray-600 hover:text-propietas-dark hover:bg-gray-50 block px-3 py-2 rounded-md text-base font-medium w-full text-left'
                >
                  {link.label}
                </button>
              ))}
              <div className='border-t border-gray-100 pt-2 mt-2'>
                <button
                  onClick={() => {
                    handleSave();
                    setIsMobileMenuOpen(false);
                  }}
                  disabled={isSaving}
                  className='w-full text-center bg-propietas-light text-white px-4 py-3 rounded-lg text-base font-medium hover:bg-cyan-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2'
                >
                  {isSaving ? <i className='ph ph-spinner animate-spin text-lg'></i> : <i className='ph ph-floppy-disk text-lg'></i>}
                  Guardar Progreso
                </button>
              </div>
            </div>
          </div>
        )}
      </nav>

      <main className='flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-12'>
        {/* Intro / Project Info Editable */}
        <section id='home' className='text-center max-w-4xl mx-auto pt-4 relative group scroll-mt-24'>
          <div className='inline-block px-3 py-1 bg-blue-50 text-propietas-dark rounded-full text-xs font-bold mb-4 tracking-wide uppercase border border-blue-100'>
            <input
              type='text'
              value={projectInfo.subtitle}
              onChange={(e) => handleUpdateInfo({subtitle: e.target.value})}
              className='bg-transparent border-transparent text-center focus:border-propietas-light focus:ring-0 w-64'
            />
          </div>
          <div className='relative'>
            <input
              type='text'
              value={projectInfo.title}
              onChange={(e) => handleUpdateInfo({title: e.target.value})}
              className='block w-full text-center text-3xl md:text-4xl font-extrabold text-gray-900 mb-2 leading-tight bg-transparent border-none focus:ring-0 focus:underline decoration-propietas-light decoration-2'
            />
            <i className='ph ph-pencil-simple text-gray-300 absolute top-1/2 -translate-y-1/2 right-10 opacity-0 group-hover:opacity-100 transition-opacity hidden md:block'></i>
          </div>

          <div className='flex flex-col md:flex-row justify-center gap-2 md:gap-4 text-sm text-gray-500 mb-4 items-center'>
            <input
              type='text'
              value={projectInfo.reference}
              onChange={(e) => handleUpdateInfo({reference: e.target.value})}
              className='bg-transparent border-b border-transparent hover:border-gray-300 focus:border-propietas-light text-center w-32 focus:ring-0'
            />
            <span className='hidden md:inline'>•</span>
            <input
              type='text'
              value={projectInfo.location}
              onChange={(e) => handleUpdateInfo({location: e.target.value})}
              className='bg-transparent border-b border-transparent hover:border-gray-300 focus:border-propietas-light text-center w-48 focus:ring-0'
            />
          </div>

          <p className='text-lg text-gray-600 leading-relaxed max-w-2xl mx-auto'>Documentación técnica, relevamiento de estado y análisis de potencial constructivo para comercialización.</p>
        </section>

        {/* Location & Map Section */}
        <div id='location' className='scroll-mt-24'>
          <LocationSection projectInfo={projectInfo} onUpdateInfo={handleUpdateInfo} />
        </div>

        {/* KPI Cards - Clean & Minimal */}
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6'>
          <div className='bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all group relative overflow-hidden'>
            <div className='absolute top-0 left-0 w-1 h-full bg-propietas-dark group-hover:bg-blue-800 transition-colors'></div>
            <p className='text-xs text-gray-500 uppercase tracking-wider font-semibold mb-2'>Superficie Total</p>
            <p className='text-3xl font-bold text-gray-900'>
              {metrics.totalArea} <span className='text-sm font-normal text-gray-500'>m²</span>
            </p>
          </div>
          <div className='bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all group relative overflow-hidden'>
            <div className='absolute top-0 left-0 w-1 h-full bg-propietas-light group-hover:bg-cyan-500 transition-colors'></div>
            <p className='text-xs text-gray-500 uppercase tracking-wider font-semibold mb-2'>Sup. Cubierta</p>
            <p className='text-3xl font-bold text-gray-900'>
              {metrics.coveredArea} <span className='text-sm font-normal text-gray-500'>m²</span>
            </p>
          </div>
          <div className='bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all group relative overflow-hidden'>
            <div className='absolute top-0 left-0 w-1 h-full bg-green-500 group-hover:bg-green-600 transition-colors'></div>
            <p className='text-xs text-gray-500 uppercase tracking-wider font-semibold mb-2'>F.O.S.</p>
            <p className='text-3xl font-bold text-gray-900'>
              {metrics.fos}% <span className='text-sm font-normal text-gray-500'>/ 60%</span>
            </p>
          </div>
          <div className='bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all group relative overflow-hidden'>
            <div className='absolute top-0 left-0 w-1 h-full bg-gray-400 group-hover:bg-gray-500 transition-colors'></div>
            <p className='text-xs text-gray-500 uppercase tracking-wider font-semibold mb-2'>Documentación</p>
            <div className='flex items-center gap-2 mt-1'>
              <i className='ph ph-check-circle text-propietas-light text-xl'></i>
              <span className='text-xl font-bold text-gray-900'>Al día</span>
            </div>
          </div>
        </div>

        {/* Documents Section (Replaces hardcoded blueprints) */}
        <div id='documents' className='scroll-mt-24'>
          <DocumentSection documents={documents} onAddDocument={handleAddDocument} onDeleteDocument={() => {}} />
        </div>

        {/* Visual Analysis */}
        <div id='analysis' className='scroll-mt-24'>
          <VisualAnalysis totalArea={metrics.totalArea} coveredArea={metrics.coveredArea} />
        </div>

        {/* Photo Gallery */}
        <div id='gallery' className='scroll-mt-24'>
          <PhotoGallery photos={photos} onAddPhoto={handleAddPhoto} />
        </div>

        {/* Checklist & Analysis */}
        <div id='checklist' className='scroll-mt-24'>
          <ChecklistSection items={checklist} onUpdateItem={handleUpdateChecklist} onAddItem={handleAddItem} />
        </div>

        {/* AI Generation Action */}
        <section id='report' className='bg-white rounded-xl border border-gray-200 p-8 shadow-sm scroll-mt-24'>
          <div className='flex flex-col md:flex-row justify-between items-center gap-6 mb-8'>
            <div>
              <h3 className='text-2xl font-bold text-gray-900 flex items-center gap-2'>
                <i className='ph ph-magic-wand text-propietas-light'></i> Diagnóstico Inteligente
              </h3>
              <p className='text-gray-600 mt-2'>Genera un informe ejecutivo comparando el estado actual con el estándar de entrega esperado por Propietas.</p>
            </div>
            <button
              onClick={handleGenerateReport}
              disabled={isGenerating}
              className='bg-propietas-dark hover:bg-blue-900 text-white px-6 py-3 rounded-lg font-medium shadow-md transition-all hover:shadow-lg disabled:opacity-50 flex items-center gap-2 min-w-[180px] justify-center'
            >
              {isGenerating ? (
                <>
                  <i className='ph ph-spinner animate-spin'></i> Analizando...
                </>
              ) : (
                <>Generar Reporte</>
              )}
            </button>
          </div>

          {/* Result Area */}
          {reportText && (
            <div className='bg-blue-50 rounded-lg p-6 border border-blue-100 animate-fade-in-down'>
              <div className='flex items-center gap-2 mb-4 text-propietas-dark font-bold border-b border-blue-200 pb-2'>
                <i className='ph ph-file-text'></i> Resultado del Análisis
              </div>
              <div className='prose prose-sm max-w-none text-gray-800 whitespace-pre-line'>{reportText}</div>
            </div>
          )}
        </section>

        {/* Contact / About Us - BRANDED */}
        <section className='bg-white border-t border-gray-200 pt-16 pb-12'>
          <div className='grid grid-cols-1 lg:grid-cols-2 gap-16'>
            {/* Institutional Text */}
            <div className='space-y-10'>
              <div>
                <h3 className='text-2xl font-bold text-propietas-dark mb-4'>Quienes Somos</h3>
                <div className='w-20 h-1 bg-propietas-light mb-6'></div>
                <p className='text-gray-600 leading-relaxed text-lg'>
                  Especialistas en Rawson y el Valle. Simplificamos tu inversión inmobiliaria con profundo conocimiento local, tecnología de vanguardia y compromiso total con tus resultados.
                </p>
              </div>

              <div className='grid grid-cols-1 md:grid-cols-2 gap-8'>
                <div>
                  <h4 className='font-bold text-propietas-dark mb-2 flex items-center gap-2'>
                    <i className='ph ph-target text-propietas-light text-xl'></i> Objetivos
                  </h4>
                  <p className='text-sm text-gray-600 leading-relaxed'>Simplificar procesos, construir relaciones de confianza y maximizar el valor de tu propiedad.</p>
                </div>
                <div>
                  <h4 className='font-bold text-propietas-dark mb-2 flex items-center gap-2'>
                    <i className='ph ph-eye text-propietas-light text-xl'></i> Visión
                  </h4>
                  <p className='text-sm text-gray-600 leading-relaxed'>Ser la inmobiliaria líder del valle, redefiniendo la experiencia con tecnología y calidez.</p>
                </div>
              </div>
            </div>

            {/* Contact Info */}
            <div className='bg-[#f8f9fa] p-8 rounded-2xl border border-gray-100'>
              <h3 className='text-xl font-bold text-gray-900 mb-6'>Contacto Directo</h3>

              <div className='space-y-6'>
                <a
                  href='https://www.ipropietas.com.ar'
                  target='_blank'
                  rel='noopener noreferrer'
                  className='flex items-center gap-4 group p-4 bg-white rounded-xl shadow-sm hover:shadow-md transition-all border border-transparent hover:border-propietas-light'
                >
                  <div className='w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center group-hover:bg-propietas-light group-hover:text-white transition-colors text-propietas-dark'>
                    <i className='ph ph-globe text-xl'></i>
                  </div>
                  <div>
                    <span className='block text-xs text-gray-500 uppercase tracking-wide'>Sitio Web</span>
                    <span className='font-bold text-gray-800'>www.ipropietas.com.ar</span>
                  </div>
                </a>

                <div className='flex items-center gap-4 p-4 bg-white rounded-xl shadow-sm border border-transparent'>
                  <div className='w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-propietas-dark'>
                    <i className='ph ph-envelope-simple text-xl'></i>
                  </div>
                  <div>
                    <span className='block text-xs text-gray-500 uppercase tracking-wide'>Email</span>
                    <span className='font-bold text-gray-800'>info@ipropietas.com.ar</span>
                  </div>
                </div>

                <div className='flex items-center gap-4 p-4 bg-white rounded-xl shadow-sm border border-transparent'>
                  <div className='w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-propietas-dark'>
                    <i className='ph ph-phone text-xl'></i>
                  </div>
                  <div>
                    <span className='block text-xs text-gray-500 uppercase tracking-wide'>Teléfonos</span>
                    <div className='flex flex-col'>
                      <span className='font-bold text-gray-800'>+(54) 9 280-4503151</span>
                      <span className='font-bold text-gray-800'>+(54) 280 436-5572</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className='bg-propietas-dark text-white py-12 mt-auto border-t border-blue-900'>
        <div className='max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8 text-sm'>
          <div className='col-span-1 md:col-span-2'>
            <div className='mb-4'>
              {/* Logo in White/Cyan for Footer */}
              <a href='https://www.ipropietas.com.ar' target='_blank' rel='noopener noreferrer' className='flex items-center group'>
                <LogoFooter />
              </a>
            </div>
            <p className='text-gray-300 text-sm max-w-xs leading-relaxed'>
              Líderes en negocios inmobiliarios en el Valle. <br />
              Transparencia, tecnología y resultados.
            </p>
          </div>
          <div>
            <h6 className='font-bold text-propietas-light mb-4 uppercase text-xs tracking-wider'>Enlaces Rápidos</h6>
            <ul className='space-y-2 text-gray-300'>
              <li>
                <a href='https://www.ipropietas.com.ar' className='hover:text-white transition'>
                  Inicio
                </a>
              </li>
              <li>
                <a href='#' className='hover:text-white transition'>
                  Propiedades
                </a>
              </li>
              <li>
                <a href='#' className='hover:text-white transition'>
                  Tasaciones
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h6 className='font-bold text-propietas-light mb-4 uppercase text-xs tracking-wider'>Legal</h6>
            <p className='text-gray-400 text-xs leading-relaxed'>
              © 2025 Propietas Inmobiliaria.
              <br />
              Todos los derechos reservados.
              <br />
              Las medidas son aproximadas.
            </p>
          </div>
        </div>
      </footer>

      {/* Chat Widget */}
      <ChatWidget contextData={{metrics, checklist, photos}} />
    </div>
  );
};

export default App;
