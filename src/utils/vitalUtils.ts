import { VitalStatus } from '../types';

export const analyzeVital = (key: string, value: any): { status: VitalStatus, color: string, message?: string, advice?: string } => {
  let status: VitalStatus = 'Normal';
  let color = 'green';
  let message = '';
  let advice = '';

  // 1. Handle empty values
  if (value === null || value === undefined || value === '--' || value === '') {
    return { status: 'No Data', color: 'gray', message: '', advice: '' };
  }

  // 2. Bypass analysis for demographic/static data (No badges will show)
  if (key === 'gender' || key === 'height' || key === 'weight' || key === 'age') {
    return { status: '', color: 'gray', message: '', advice: '' };
  }

  // 3. Analyze actual health vitals
  if (key === 'bloodPressure') {
    const [sys, dia] = (value as string).split('/').map(Number);
    if (sys && dia) {
      if (sys > 180 || dia > 120) {
        status = 'Critical'; color = 'red'; message = 'Hypertensive Crisis. Seek emergency care immediately.';
      } else if (sys >= 140 || dia >= 90) {
        status = 'Critical'; color = 'red'; message = 'High Blood Pressure (Stage 2).'; advice = 'Sit quietly, avoid stress, and contact your doctor if this persists.';
      } else if (sys >= 130 || dia >= 80) {
        status = 'Warning'; color = 'orange'; message = 'High Blood Pressure (Stage 1).'; advice = 'Sit down, breathe deeply, and try checking again in 30 minutes.';
      } else if (sys >= 120 && dia < 80) {
        status = 'Warning'; color = 'orange'; message = 'Elevated Blood Pressure.'; advice = 'Adopt healthy lifestyle changes and monitor daily.';
      }
    }
  } else {
    const numVal = Number(value);
    
    if (key === 'heartRate') {
      if (numVal > 140 || numVal < 40) { status = 'Critical'; color = 'red'; message = 'Heart rate is critically unstable.'; }
      else if (numVal > 100 || numVal < 55) { status = 'Warning'; color = 'orange'; message = 'Heart rate is abnormal.'; advice = 'Try sitting down, resting, and taking deep breaths.'; }
    } else if (key === 'bodyTemperature') {
      if (numVal > 40 || numVal < 35) { status = 'Critical'; color = 'red'; message = 'Body temperature is critically dangerous.'; }
      else if (numVal > 37.5) { status = 'Warning'; color = 'orange'; message = 'You have a fever.'; advice = 'Stay hydrated and rest.'; }
    } else if (key === 'oxygenSaturation') {
      if (numVal < 88) { status = 'Critical'; color = 'red'; message = 'Oxygen levels are critically low.'; }
      else if (numVal < 95) { status = 'Warning'; color = 'orange'; message = 'Oxygen levels are below normal.'; advice = 'Sit upright and take deep breaths.'; }
    } else if (key === 'bloodSugar') {
      if (numVal < 54 || numVal > 250) { status = 'Critical'; color = 'red'; message = 'Blood sugar is extremely dangerous.'; }
      else if (numVal < 70 || numVal > 180) { status = 'Warning'; color = 'orange'; message = 'Blood sugar is abnormal.'; advice = 'Manage your diet and consult your doctor.'; }
      else { status = 'Normal'; color = 'green'; }
    } 
  }
  
  return { status, color, message, advice };
};