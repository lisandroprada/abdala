import { doc, setDoc, getDoc } from "firebase/firestore";
import { db } from "./firebase";
import { ChecklistItem, Photo, PropertyMetrics, PdfDocument, ProjectInfo } from "../types";

const REPORT_COLLECTION = "reports";
const REPORT_ID = "abdala-main"; // ID fijo para este informe específico

interface ReportData {
  projectInfo: ProjectInfo;
  checklist: ChecklistItem[];
  photos: Photo[];
  documents: PdfDocument[];
  metrics: PropertyMetrics;
  generatedReport: string | null;
  lastUpdated: string;
}

export const saveReportData = async (
  projectInfo: ProjectInfo,
  checklist: ChecklistItem[], 
  photos: Photo[], 
  documents: PdfDocument[],
  metrics: PropertyMetrics,
  generatedReport: string | null
) => {
  try {
    const reportRef = doc(db, REPORT_COLLECTION, REPORT_ID);
    const data: ReportData = {
      projectInfo,
      checklist,
      photos,
      documents,
      metrics,
      generatedReport,
      lastUpdated: new Date().toISOString()
    };
    
    await setDoc(reportRef, data, { merge: true });
    console.log("Report saved successfully to Firebase");
    return true;
  } catch (error) {
    console.error("Error saving report to Firebase:", error);
    throw error;
  }
};

export const loadReportData = async (): Promise<Partial<ReportData> | null> => {
  try {
    const reportRef = doc(db, REPORT_COLLECTION, REPORT_ID);
    const docSnap = await getDoc(reportRef);

    if (docSnap.exists()) {
      return docSnap.data() as ReportData;
    } else {
      console.log("No such document!");
      return null;
    }
  } catch (error) {
    console.error("Error loading report from Firebase:", error);
    throw error;
  }
};
