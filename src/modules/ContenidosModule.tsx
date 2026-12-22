import { Edit3, FileText, Plus } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../store/AppContext';
import { FaqItem, LegalDocument } from '../types';
import { Modal } from '../components/ui/Modal';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusLabel } from '../components/ui/StatusLabel';

export function ContenidosModule() {
  const { state, updateState, addAudit, showToast, guardWrite, usuarioActual } = useApp();
  const [tab, setTab] = useState<'legales' | 'faqs' | 'contacto'>('legales');

  const [newDocTipo, setNewDocTipo] = useState<LegalDocument['tipo']>('Términos y condiciones');
  const [newDocOpen, setNewDocOpen] = useState(false);
  const [docVersion, setDocVersion] = useState('v3.3');
  const [docContent, setDocContent] = useState('');

  const [faqModal, setFaqModal] = useState(false);
  const [editingFaq, setEditingFaq] = useState<FaqItem | null>(null);
  const [faqForm, setFaqForm] = useState({ categoria: 'Puntos', pregunta: '', respuesta: '' });
  const [whatsappDraft, setWhatsappDraft] = useState(state.settings.whatsappSoporte);

  const saveWhatsapp = () => {
    if (!guardWrite('actualizar el WhatsApp oficial de soporte')) return;
    const trimmed = whatsappDraft.trim();
    if (!trimmed) return;
    const prevValue = state.settings.whatsappSoporte;
    updateState((prev) => ({
      ...prev,
      settings: { ...prev.settings, whatsappSoporte: trimmed },
    }));
    addAudit(
      'Contenidos',
      'Edición WhatsApp soporte',
      `WhatsApp oficial actualizado: previo "${prevValue}" -> nuevo "${trimmed}".`
    );
    showToast('exito', 'WhatsApp actualizado', trimmed);
  };

  const publishVersion = () => {
    if (!docVersion.trim() || !docContent.trim()) return;
    const nuevo: LegalDocument = {
      id: `leg-${Date.now()}`,
      tipo: newDocTipo,
      version: docVersion.trim(),
      fechaPublicacion: '2026-12-21',
      contenido: docContent.trim(),
      publicadoPor: usuarioActual,
      activa: true,
    };
    updateState((prev) => ({
      ...prev,
      legalDocuments: [
        nuevo,
        ...prev.legalDocuments.map((d) =>
          d.tipo === newDocTipo ? { ...d, activa: false } : d
        ),
      ],
    }));
    addAudit('Contenidos', 'Nueva versión legal', `Publicada ${nuevo.tipo} ${nuevo.version}.`);
    showToast('exito', 'Versión publicada', `${nuevo.tipo} ${nuevo.version} está vigente.`);
    setNewDocOpen(false);
    setDocContent('');
  };

  const saveFaq = () => {
    if (!faqForm.pregunta.trim() || !faqForm.respuesta.trim()) return;
    if (editingFaq) {
      updateState((prev) => ({
        ...prev,
        faqs: prev.faqs.map((f) =>
          f.id === editingFaq.id ? { ...f, ...faqForm } : f
        ),
      }));
      addAudit('Contenidos', 'Edición FAQ', `Actualizada pregunta: "${faqForm.pregunta}".`);
    } else {
      updateState((prev) => ({
        ...prev,
        faqs: [{ id: `faq-${Date.now()}`, ...faqForm, activa: true }, ...prev.faqs],
      }));
      addAudit('Contenidos', 'Alta FAQ', `Agregada pregunta: "${faqForm.pregunta}".`);
    }
    showToast('exito', 'Pregunta frecuente guardada');
    setFaqModal(false);
    setEditingFaq(null);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Contenidos y legales"
        meta="Comunicación"
        description="Versionado de documentos legales, administración de preguntas frecuentes y canales oficiales de contacto."
      />

      <div className="inline-flex flex-wrap p-1 rounded-[10px] bg-white border border-[#C7C9C8]/70 gap-1">
        {(
          [
            ['legales', 'Textos legales'],
            ['faqs', 'Preguntas frecuentes'],
            ['contacto', 'Datos de contacto'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`min-h-[42px] px-4 rounded-[8px] text-[14px] font-bold cursor-pointer ${
              tab === key ? 'bg-black text-white' : 'text-[#55585E] hover:text-black'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'legales' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                if (!guardWrite('publicar una nueva versión legal')) return;
                setNewDocOpen(true);
              }}
              className="min-h-[44px] px-5 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[16px] font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" strokeWidth={1.75} />
              <span>Publicar nueva versión</span>
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4">
            {state.legalDocuments.map((doc) => (
              <article key={doc.id} className="bg-white rounded-[14px] border border-[#C7C9C8]/70 p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-[#E30613]" strokeWidth={1.75} />
                    <h3 className="font-display text-[22px] font-bold text-black">
                      {doc.tipo} · {doc.version}
                    </h3>
                  </div>
                  <StatusLabel label={doc.activa ? 'Vigente' : 'Histórica'} tone={doc.activa ? 'exito' : 'neutro'} />
                </div>
                <p className="text-[12px] text-[#55585E] mb-3">
                  Publicada el {doc.fechaPublicacion} por {doc.publicadoPor}
                </p>
                <p className="text-[14px] text-black leading-relaxed">{doc.contenido}</p>
              </article>
            ))}
          </div>
        </div>
      )}

      {tab === 'faqs' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                if (!guardWrite('agregar una pregunta frecuente')) return;
                setEditingFaq(null);
                setFaqForm({ categoria: 'Puntos', pregunta: '', respuesta: '' });
                setFaqModal(true);
              }}
              className="min-h-[44px] px-5 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[16px] font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" strokeWidth={1.75} />
              <span>Nueva pregunta</span>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {state.faqs.map((faq) => (
              <article key={faq.id} className="bg-white rounded-[14px] border border-[#C7C9C8]/70 p-5 shadow-sm flex flex-col justify-between gap-3">
                <div>
                  <span className="text-[12px] font-bold text-[#E30613]">{faq.categoria}</span>
                  <h3 className="text-[16px] font-bold text-black mt-1">{faq.pregunta}</h3>
                  <p className="text-[14px] text-[#55585E] mt-2 leading-relaxed">{faq.respuesta}</p>
                </div>
                <div className="flex justify-end pt-2 border-t border-[#C7C9C8]/40">
                  <button
                    type="button"
                    onClick={() => {
                      if (!guardWrite('editar una pregunta frecuente')) return;
                      setEditingFaq(faq);
                      setFaqForm({ categoria: faq.categoria, pregunta: faq.pregunta, respuesta: faq.respuesta });
                      setFaqModal(true);
                    }}
                    className="min-h-[36px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white hover:bg-[#F4F5F7] text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>Editar</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {tab === 'contacto' && (
        <div className="bg-white rounded-[14px] border border-[#C7C9C8]/70 p-6 shadow-sm max-w-2xl">
          <h3 className="font-display text-[24px] font-bold text-black mb-4">
            Canales de contacto publicados en la app
          </h3>
          <dl className="divide-y divide-[#C7C9C8]/50 text-[14px]">
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-[#55585E]">Correo de soporte</dt>
              <dd className="font-semibold text-black">{state.settings.correoSoporte}</dd>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-[#55585E]">Teléfono</dt>
              <dd className="font-semibold text-black tabular-nums">{state.settings.telefonoSoporte}</dd>
            </div>
            <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <dt className="text-[#55585E]">WhatsApp oficial (editable)</dt>
              <dd className="flex items-center gap-2">
                <input
                  aria-label="Número oficial de WhatsApp de soporte"
                  value={whatsappDraft}
                  onChange={(e) => setWhatsappDraft(e.target.value)}
                  className="min-h-[40px] px-3 rounded-[8px] border border-[#C7C9C8] text-[14px] font-semibold text-black tabular-nums"
                />
                <button
                  type="button"
                  onClick={saveWhatsapp}
                  className="min-h-[40px] px-3.5 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[13px] font-semibold cursor-pointer"
                >
                  Guardar
                </button>
              </dd>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-[#55585E]">Horario de atención</dt>
              <dd className="font-semibold text-black">{state.settings.horarioAtencion}</dd>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-[#55585E]">Matriz</dt>
              <dd className="font-semibold text-black text-right">{state.settings.direccionMatriz}</dd>
            </div>
          </dl>
          <p className="text-[12px] text-[#55585E] mt-4">
            Estos valores se editan desde Sistema &gt; Configuración.
          </p>
        </div>
      )}

      <Modal
        open={newDocOpen}
        onClose={() => setNewDocOpen(false)}
        title="Publicar nueva versión legal"
        footer={
          <>
            <button type="button" onClick={() => setNewDocOpen(false)} className="min-h-[44px] px-4 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] font-semibold cursor-pointer">
              Cancelar
            </button>
            <button type="button" onClick={publishVersion} className="min-h-[44px] px-5 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[16px] font-semibold cursor-pointer">
              Publicar
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[13px] font-semibold text-black mb-1">Documento</label>
              <select value={newDocTipo} onChange={(e) => setNewDocTipo(e.target.value as LegalDocument['tipo'])} className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[15px]">
                <option value="Términos y condiciones">Términos y condiciones</option>
                <option value="Política de privacidad">Política de privacidad</option>
                <option value="Reglamento del Club">Reglamento del Club</option>
              </select>
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-black mb-1">Versión</label>
              <input value={docVersion} onChange={(e) => setDocVersion(e.target.value)} className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px]" />
            </div>
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Contenido</label>
            <textarea rows={5} value={docContent} onChange={(e) => setDocContent(e.target.value)} className="w-full p-3 rounded-[8px] border border-[#C7C9C8] text-[14px]" />
          </div>
        </div>
      </Modal>

      <Modal
        open={faqModal}
        onClose={() => setFaqModal(false)}
        title={editingFaq ? 'Editar pregunta frecuente' : 'Nueva pregunta frecuente'}
        footer={
          <>
            <button type="button" onClick={() => setFaqModal(false)} className="min-h-[44px] px-4 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] font-semibold cursor-pointer">
              Cancelar
            </button>
            <button type="button" onClick={saveFaq} className="min-h-[44px] px-5 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[16px] font-semibold cursor-pointer">
              Guardar
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Categoría</label>
            <input value={faqForm.categoria} onChange={(e) => setFaqForm({ ...faqForm, categoria: e.target.value })} className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px]" />
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Pregunta</label>
            <input value={faqForm.pregunta} onChange={(e) => setFaqForm({ ...faqForm, pregunta: e.target.value })} className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px]" />
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Respuesta</label>
            <textarea rows={3} value={faqForm.respuesta} onChange={(e) => setFaqForm({ ...faqForm, respuesta: e.target.value })} className="w-full p-3 rounded-[8px] border border-[#C7C9C8] text-[14px]" />
          </div>
        </div>
      </Modal>
    </div>
  );
}
