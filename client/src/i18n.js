import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      learning: {
        courses: 'Courses', roadmap: 'Learning Roadmap', topic: 'Topic',
        learningObjectives: 'Learning Objectives', keyTakeaways: 'Key Takeaways',
        learningProgress: 'Learning Progress', completeLearning: 'Complete Learning',
        learningCompleted: 'Learning Completed', previousTopic: 'Previous Topic',
        continuePractice: 'Continue Practice', completeLearningFirst: 'Complete learning to continue to practice',
        loading: 'Loading lesson...', error: 'Unable to load this lesson.', locked: 'This topic is currently locked.',
        current: 'Current', completed: 'Completed', inProgress: 'In progress', available: 'Available',
        review: 'Review', estimatedTime: '{{minutes}} min learning time', askMentor: 'Ask AI Mentor',
        needHelp: 'Need help with this topic?', retry: 'Retry', backToRoadmap: 'Back to roadmap', enroll: 'Enroll to start learning', status: 'Status',
        practiceComingSoon: 'Practice is coming in Phase 3.', topicNotFound: 'Topic not found.',
        practice: 'Practice', challenge: 'Challenge', runCheck: 'Run / Check', submit: 'Submit', reset: 'Reset',
        passed: 'Passed', failed: 'Failed', previous: 'Previous', next: 'Next', progress: 'Progress', attempts: 'Attempts',
        basic: 'Basic', easy: 'Basic', medium: 'Intermediate', hard: 'Advanced', intermediate: 'Intermediate', advanced: 'Advanced', instructions: 'Instructions', constraints: 'Constraints',
        returnRequired: 'Return the required value for challenge {{number}}.', safeValidation: 'Your code is checked safely without being executed on the server.',
        codeEditor: 'Code editor', resultWillAppear: 'Run a check or submit your solution to see feedback.', noPractice: 'No practice questions are available for this topic.',
        topicCompleted: 'Topic Completed', continueNextTopic: 'Continue to Next Topic', courseCompleted: 'Course Completed', startPractice: 'Start Practice', continueLearning: 'Continue Learning', reviewTopic: 'Review Topic'
      }
    }
  },
  ta: {
    translation: {
      learning: {
        courses: 'பாடநெறிகள்', roadmap: 'கற்றல் வரைபடம்', topic: 'தலைப்பு',
        learningObjectives: 'கற்றல் நோக்கங்கள்', keyTakeaways: 'முக்கிய குறிப்புகள்',
        learningProgress: 'கற்றல் முன்னேற்றம்', completeLearning: 'கற்றலை முடிக்கவும்',
        learningCompleted: 'கற்றல் முடிந்தது', previousTopic: 'முந்தைய தலைப்பு',
        continuePractice: 'பயிற்சியைத் தொடரவும்', completeLearningFirst: 'பயிற்சியைத் தொடர முதலில் கற்றலை முடிக்கவும்',
        loading: 'பாடம் ஏற்றப்படுகிறது...', error: 'இந்தப் பாடத்தை ஏற்ற முடியவில்லை.', locked: 'இந்தத் தலைப்பு தற்போது பூட்டப்பட்டுள்ளது.',
        current: 'தற்போது', completed: 'முடிந்தது', inProgress: 'நடைபெறுகிறது', available: 'கிடைக்கிறது',
        review: 'மீள்பார்வை', estimatedTime: '{{minutes}} நிமிட கற்றல் நேரம்', askMentor: 'AI வழிகாட்டியைக் கேளுங்கள்',
        needHelp: 'இந்தத் தலைப்பில் உதவி வேண்டுமா?', retry: 'மீண்டும் முயற்சிக்கவும்', backToRoadmap: 'வரைபடத்திற்குத் திரும்பு', enroll: 'கற்க பதிவு செய்யவும்', status: 'நிலை',
        practiceComingSoon: 'பயிற்சி Phase 3-ல் வருகிறது.', topicNotFound: 'தலைப்பு கிடைக்கவில்லை.'
      }
    }
  },
  hi: {
    translation: {
      learning: {
        courses: 'कोर्स', roadmap: 'लर्निंग रोडमैप', topic: 'विषय',
        learningObjectives: 'सीखने के उद्देश्य', keyTakeaways: 'मुख्य बातें',
        learningProgress: 'सीखने की प्रगति', completeLearning: 'सीखना पूरा करें',
        learningCompleted: 'सीखना पूरा हुआ', previousTopic: 'पिछला विषय',
        continuePractice: 'अभ्यास जारी रखें', completeLearningFirst: 'अभ्यास जारी रखने से पहले सीखना पूरा करें',
        loading: 'पाठ लोड हो रहा है...', error: 'यह पाठ लोड नहीं हो सका।', locked: 'यह विषय अभी लॉक है।',
        current: 'वर्तमान', completed: 'पूर्ण', inProgress: 'जारी है', available: 'उपलब्ध',
        review: 'दोहराएं', estimatedTime: '{{minutes}} मिनट का सीखने का समय', askMentor: 'AI मेंटर से पूछें',
        needHelp: 'क्या इस विषय में मदद चाहिए?', retry: 'फिर से कोशिश करें', backToRoadmap: 'रोडमैप पर वापस', enroll: 'सीखना शुरू करने के लिए नामांकन करें', status: 'स्थिति',
        practiceComingSoon: 'अभ्यास Phase 3 में आएगा।', topicNotFound: 'विषय नहीं मिला।'
      }
    }
  }
};

i18n.use(initReactI18next).init({
  resources,
  lng: 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
  react: { useSuspense: false }
});

export default i18n;
