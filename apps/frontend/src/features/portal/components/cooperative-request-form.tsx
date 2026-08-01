"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { readUser } from "@/features/auth/auth-session";
import { DocumentChecklist } from "@/features/dashboard/components/document-checklist";
import { useLanguage } from "@/features/i18n/use-language";
import { api } from "@/lib/api/client";
import type { ApiResponse, CooperativeRequest, RequestDocumentChecklist } from "@/types/api";

type SubmissionResult = { id: number; reference: string; status: string; message: string };
type RequiredField = "cooperativeName" | "region" | "province" | "address" | "membersCount" | "womenRate" | "contactName" | "phone" | "email";
type FieldErrors = Partial<Record<RequiredField, string>>;

const emptyChecklist: RequestDocumentChecklist = { items: [], progress: 0, complete: 0, total: 0 };

const documentOptions = [
  { fr: "Trois propositions de nom", ar: "ثلاثة اقتراحات للتسمية" },
  { fr: "Liste des membres fondateurs", ar: "لائحة الأعضاء المؤسسين" },
  { fr: "Copies des pièces d’identité", ar: "نسخ بطائق التعريف" },
  { fr: "Adresse du siège", ar: "عنوان المقر" },
  { fr: "Projet de statuts", ar: "مشروع النظام الأساسي" },
  { fr: "Capital prévu", ar: "رأس المال المتوقع" },
];

const initialForm = {
  cooperativeName: "",
  categoryName: "Agriculture & terroir",
  region: "Drâa-Tafilalet",
  province: "Ouarzazate",
  communeRurale: "",
  creationDate: "",
  address: "",
  membersCount: "5",
  womenRate: "0",
  onssaApproval: "",
  benefitedEquipment: "",
  equipmentNeeds: "",
  organism: "",
  activityDescription: "",
  contactName: "",
  phone: "",
  email: "",
  documentsReady: [] as string[],
};

export function CooperativeRequestForm() {
  const { isArabic } = useLanguage();
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SubmissionResult | null>(null);
  const [checklist, setChecklist] = useState<RequestDocumentChecklist>(emptyChecklist);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const submittingRef = useRef(false);

  useEffect(() => {
    const user = readUser();
    if (!user) return;

    setForm(current => ({
      ...current,
      contactName: current.contactName || user.fullName || "",
      phone: current.phone || user.phone || "",
      email: current.email || user.email || "",
    }));
  }, []);

  function updateField(name: string, value: string) {
    setForm(current => ({ ...current, [name]: value }));
    setFieldErrors(current => {
      if (!(name in current)) return current;
      const next = { ...current };
      delete next[name as RequiredField];
      return next;
    });
  }

  function toggleDocument(document: string) {
    setForm(current => ({
      ...current,
      documentsReady: current.documentsReady.includes(document)
        ? current.documentsReady.filter(item => item !== document)
        : [...current.documentsReady, document],
    }));
  }

  function validateForm(): FieldErrors {
    const requiredMessage = isArabic ? "هذا الحقل ضروري." : "Ce champ est obligatoire.";
    const errors: FieldErrors = {};

    (["cooperativeName", "region", "province", "address", "contactName", "phone"] as RequiredField[]).forEach(field => {
      if (!form[field].trim()) errors[field] = requiredMessage;
    });

    const membersCount = Number(form.membersCount);
    if (!Number.isInteger(membersCount) || membersCount < 5) {
      errors.membersCount = isArabic ? "يجب أن تضم التعاونية 5 أعضاء على الأقل." : "La coopérative doit compter au moins 5 membres.";
    }

    const womenRate = Number(form.womenRate);
    if (!Number.isFinite(womenRate) || womenRate < 0 || womenRate > 100) {
      errors.womenRate = isArabic ? "يجب أن تكون النسبة بين 0 و100." : "Le taux doit être compris entre 0 et 100.";
    }

    const phoneDigits = form.phone.replace(/\D/g, "");
    if (form.phone.trim() && (phoneDigits.length < 9 || phoneDigits.length > 15)) {
      errors.phone = isArabic ? "أدخل رقم هاتف صالحاً." : "Saisissez un numéro de téléphone valide.";
    }

    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errors.email = isArabic ? "أدخل بريداً إلكترونياً صالحاً." : "Saisissez une adresse email valide.";
    }

    return errors;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current) return;

    const formElement = event.currentTarget;
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      setError(isArabic ? "يرجى تصحيح الحقول المشار إليها قبل إرسال الطلب." : "Veuillez corriger les champs indiqués avant d’envoyer la demande.");
      requestAnimationFrame(() => formElement.querySelector<HTMLElement>("[aria-invalid='true']")?.focus());
      return;
    }

    submittingRef.current = true;
    const existingRequestId = result?.id ?? null;
    setLoading(true);
    setError(null);
    setFieldErrors({});

    try {
      const payload = { ...form, membersCount: Number(form.membersCount), womenRate: Number(form.womenRate) };

      const saved = existingRequestId
        ? await api.put<ApiResponse<CooperativeRequest>>(`/cooperative-requests/${existingRequestId}`, payload)
        : await api.post<ApiResponse<SubmissionResult>>("/cooperative-requests", payload);

      const savedId = existingRequestId ?? (saved.data as SubmissionResult).id;
      const savedReference = existingRequestId
        ? ((saved.data as CooperativeRequest).payload?.reference ?? result?.reference ?? `DEMANDE-${savedId}`)
        : (saved.data as SubmissionResult).reference;

      setResult({
        id: savedId,
        reference: savedReference,
        status: (saved.data as CooperativeRequest | SubmissionResult).status,
        message: existingRequestId ? (isArabic ? "تم تحديث الطلب." : "Demande mise à jour.") : (saved.data as SubmissionResult).message,
      });

      try {
        const checklistResponse = await api.get<ApiResponse<RequestDocumentChecklist>>(`/cooperative-requests/${savedId}/documents`);
        setChecklist(checklistResponse.data);
      } catch {
        setChecklist(emptyChecklist);
      }
    } catch (exception) {
      setError(exception instanceof Error ? exception.message : isArabic ? "تعذر إرسال الطلب." : "Impossible d’envoyer la demande.");
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  }

  const requiredLabel = <span className="required-field-mark">{isArabic ? "ضروري" : "Obligatoire"}</span>;
  const optionalLabel = <span className="optional-field-mark">{isArabic ? "اختياري" : "Optionnel"}</span>;

  return <section className="request-form-section" id="demande" dir={isArabic ? "rtl" : "ltr"}>
    <div className="request-form-heading">
      <p>{isArabic ? "طلب عبر الإنترنت" : "DEMANDE EN LIGNE"}</p>
      <h2>{isArabic ? "أودع طلب إنشاء تعاونيتك." : "Déposez votre première demande de création."}</h2>
      <span>{isArabic ? "ستُرسل المعلومات إلى الإدارة ويمكنك تتبعها من فضاء التعاونية." : "Les informations seront transmises à l’administration et pourront être suivies depuis l’espace coopérative."}</span>
    </div>

    <form className="request-form" onSubmit={submit} noValidate>
      <div className="form-panel">
        <h3>{isArabic ? "معلومات التعاونية" : "Informations de la coopérative"}</h3>
        <p className="required-fields-note">{isArabic ? "الحقول المشار إليها بعبارة «ضروري» مطلوبة لإرسال الطلب." : "Les champs marqués « Obligatoire » doivent être renseignés."}</p>
        <div className="form-grid">
          <label>{isArabic ? "الاسم المقترح" : "Nom proposé"} {requiredLabel}<input value={form.cooperativeName} onChange={event => updateField("cooperativeName", event.target.value)} placeholder={isArabic ? "مثال: تعاونية أطلس بيو" : "Ex: Coopérative Atlas Bio"} aria-invalid={Boolean(fieldErrors.cooperativeName)} />{fieldErrors.cooperativeName && <small className="field-error">{fieldErrors.cooperativeName}</small>}</label>
          <label>{isArabic ? "القطاع" : "Secteur"}<select value={form.categoryName} onChange={event => updateField("categoryName", event.target.value)}><option>Agriculture & terroir</option><option>Artisanat</option><option>Services</option><option>Commerce solidaire</option><option>Multi-secteurs</option></select></label>
          <label>{isArabic ? "الجهة" : "Région"} {requiredLabel}<input value={form.region} onChange={event => updateField("region", event.target.value)} aria-invalid={Boolean(fieldErrors.region)} />{fieldErrors.region && <small className="field-error">{fieldErrors.region}</small>}</label>
          <label>{isArabic ? "الإقليم" : "Province"} {requiredLabel}<input value={form.province} onChange={event => updateField("province", event.target.value)} aria-invalid={Boolean(fieldErrors.province)} />{fieldErrors.province && <small className="field-error">{fieldErrors.province}</small>}</label>
          <label>{isArabic ? "الجماعة القروية" : "Commune rurale"}<input value={form.communeRurale} onChange={event => updateField("communeRurale", event.target.value)} placeholder={isArabic ? "مثال: تازناخت" : "Ex: Taznakht"} /></label>
          <label>{isArabic ? "تاريخ الإنشاء" : "Date de création"}<input type="date" value={form.creationDate} onChange={event => updateField("creationDate", event.target.value)} /></label>
          <label className="wide">{isArabic ? "عنوان المقر" : "Adresse du siège"} {requiredLabel}<input value={form.address} onChange={event => updateField("address", event.target.value)} placeholder={isArabic ? "الجماعة، الحي، العنوان..." : "Commune, quartier, adresse..."} aria-invalid={Boolean(fieldErrors.address)} />{fieldErrors.address && <small className="field-error">{fieldErrors.address}</small>}</label>
          <label>{isArabic ? "عدد الأعضاء" : "Nombre de membres"} {requiredLabel}<input type="number" step="1" min="5" value={form.membersCount} onWheel={event => event.currentTarget.blur()} onChange={event => updateField("membersCount", event.target.value)} aria-invalid={Boolean(fieldErrors.membersCount)} />{fieldErrors.membersCount && <small className="field-error">{fieldErrors.membersCount}</small>}</label>
          <label>{isArabic ? "نسبة النساء (%)" : "Taux de femmes (%)"} {requiredLabel}<input type="number" step="1" min="0" max="100" value={form.womenRate} onWheel={event => event.currentTarget.blur()} onChange={event => updateField("womenRate", event.target.value)} aria-invalid={Boolean(fieldErrors.womenRate)} />{fieldErrors.womenRate && <small className="field-error">{fieldErrors.womenRate}</small>}</label>
          <label>{isArabic ? "اعتماد ONSSA" : "Agrément ONSSA"}<select value={form.onssaApproval} onChange={event => updateField("onssaApproval", event.target.value)}><option value="">{isArabic ? "غير محدد" : "Non renseigné"}</option><option>Oui</option><option>Non</option></select></label>
          <label>{isArabic ? "استفادت من تجهيزات؟" : "A déjà bénéficié du matériel ?"}<select value={form.benefitedEquipment} onChange={event => updateField("benefitedEquipment", event.target.value)}><option value="">{isArabic ? "غير محدد" : "Non renseigné"}</option><option>Oui</option><option>Non</option></select></label>
          <label>{isArabic ? "المنظمة / الشريك" : "Organisme"}<input value={form.organism} onChange={event => updateField("organism", event.target.value)} placeholder="ODCO / INDH / ADS..." /></label>
          <label className="wide">{isArabic ? "الحاجيات في التجهيز أو تهيئة المقر" : "Besoin en matériels et aménagement"}<textarea value={form.equipmentNeeds} onChange={event => updateField("equipmentNeeds", event.target.value)} placeholder={isArabic ? "اذكر الحاجيات إن وجدت." : "Indiquez les besoins si nécessaire."} /></label>
          <label className="wide">{isArabic ? "النشاط الرئيسي" : "Activité principale"}<textarea value={form.activityDescription} onChange={event => updateField("activityDescription", event.target.value)} placeholder={isArabic ? "صف المنتجات أو الخدمات أو أهداف التعاونية." : "Décrivez les produits, services ou objectifs de la coopérative."} /></label>
        </div>
      </div>

      <div className="form-panel">
        <h3>{isArabic ? "المسؤول عن التواصل" : "Contact responsable"}</h3>
        <div className="form-grid">
          <label>{isArabic ? "الاسم الكامل" : "Nom complet"} {requiredLabel}<input value={form.contactName} onChange={event => updateField("contactName", event.target.value)} aria-invalid={Boolean(fieldErrors.contactName)} />{fieldErrors.contactName && <small className="field-error">{fieldErrors.contactName}</small>}</label>
          <label>{isArabic ? "الهاتف" : "Téléphone"} {requiredLabel}<input type="tel" dir="ltr" value={form.phone} onChange={event => updateField("phone", event.target.value)} placeholder="+212 6 00 00 00 00" aria-invalid={Boolean(fieldErrors.phone)} />{fieldErrors.phone && <small className="field-error">{fieldErrors.phone}</small>}</label>
          <label className="wide">{isArabic ? "البريد الإلكتروني" : "Email"} {optionalLabel}<input type="email" dir="ltr" value={form.email} onChange={event => updateField("email", event.target.value)} placeholder="nom@exemple.ma" aria-invalid={Boolean(fieldErrors.email)} />{fieldErrors.email && <small className="field-error">{fieldErrors.email}</small>}</label>
        </div>
      </div>

      <div className="form-panel">
        <h3>{isArabic ? "الوثائق المطلوبة" : "Documents à fournir"}</h3>
        <p className="form-panel-note">{isArabic ? "هذه اللائحة تحضيرية ولا تمنع إرسال الطلب. حدد ما هو جاهز الآن، ثم ارفع الوثائق المطلوبة بعد حفظ الطلب أو لاحقاً من «ملفي»." : "Cette liste sert à préparer le dossier et ne bloque pas son envoi. Cochez ce qui est prêt, puis téléversez les documents obligatoires après l’enregistrement ou plus tard dans « Mon dossier »."}</p>
        <div className="document-options">
          {documentOptions.map(document => {
            const value = document.fr;
            return <label key={value}>
              <input type="checkbox" checked={form.documentsReady.includes(value)} onChange={() => toggleDocument(value)} />
              <span>{isArabic ? document.ar : document.fr}</span>
            </label>;
          })}
        </div>
      </div>

      {error && <div className="form-error" role="alert">{error}</div>}
      {result && <div className="form-success" role="status"><strong>{result.reference}</strong><span>{isArabic ? "تم حفظ طلبك بنجاح. احتفظ بهذا المرجع لتتبع الطلب، ويمكنك الآن إضافة الوثائق أسفله." : `${result.message} Conservez cette référence pour suivre votre demande, puis ajoutez les documents ci-dessous.`}</span></div>}
      {result && <div id="documents-upload"><DocumentChecklist requestId={result.id} checklist={checklist} mode="user" /></div>}

      <div className="request-form-actions">
        <button type="submit" disabled={loading}>{loading ? (isArabic ? "جار الإرسال..." : "Envoi en cours...") : result ? (isArabic ? "حفظ التعديلات" : "Enregistrer les modifications") : (isArabic ? "حفظ الطلب" : "Enregistrer ma demande")}</button>
        <a href="/mon-dossier">{isArabic ? "عرض ملفي" : "Voir mon dossier"}</a>
      </div>
    </form>
  </section>;
}
