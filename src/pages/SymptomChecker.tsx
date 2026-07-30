import React from 'react';
import MainLayout from '../layouts/MainLayout';
import AiChatInterface, { ChatMessage, parseAiJsonPayload } from '../components/common/AiChatInterface';
import { APPOINTMENT_API, DOCTOR_API, authFetch } from '../services/api';

const SymptomChecker: React.FC = () => {
  const handleSendMessage = async (userText: string): Promise<ChatMessage> => {
    const q = encodeURIComponent(userText.trim());

    // Query both Appointment AI Triage and Doctor AI Specialty Recommend endpoints
    const [triageRes, recommendRes] = await Promise.allSettled([
      authFetch(`${APPOINTMENT_API}/api/v1/appointments/ai/triage?symptoms=${q}`),
      authFetch(`${DOCTOR_API}/api/v1/doctors/recommend?symptoms=${q}`),
    ]);

    let triageRaw: any = null;
    let recommendRaw: any = null;

    if (triageRes.status === 'fulfilled') {
      triageRaw = triageRes.value;
    }
    if (recommendRes.status === 'fulfilled') {
      recommendRaw = recommendRes.value;
    }

    const parsedTriage = parseAiJsonPayload(triageRaw);
    const parsedRecommend = parseAiJsonPayload(recommendRaw);

    const mergedParsed = {
      ...parsedRecommend,
      ...parsedTriage,
      explanation: parsedTriage.explanation || parsedRecommend.explanation || 'Based on your symptoms, we recommend consulting a specialist for a detailed evaluation.',
    };

    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    return {
      id: String(Date.now()),
      sender: 'ai',
      text: mergedParsed.explanation,
      timestamp: time,
      parsedData: mergedParsed,
    };
  };

  return (
    <MainLayout searchPlaceholder="Search symptoms or advice...">
      <div className="p-4 sm:p-6">
        <AiChatInterface
          title="AI Symptom Checker & Triage"
          subtitle="Describe your symptoms below to receive immediate AI triage, specialty guidance, and ER recommendations."
          placeholder="Describe your symptoms (e.g. Chest pain, severe headache, rash)..."
          examplePrompts={[
            'Chest pain and shortness of breath',
            'Persistent cough and fever for 3 days',
            'Frequent headaches with dizziness',
            'Joint pain and morning stiffness',
          ]}
          onSendMessage={handleSendMessage}
          quickActionPath="/appointments/book"
          quickActionLabel="Book Appointment"
        />
      </div>
    </MainLayout>
  );
};

export default SymptomChecker;
