import { useRouter } from 'expo-router';
import { useState } from 'react';

import { FitDnaDraft, toFitDnaDraft } from '@/api/bloople';
import { AboutYouStep } from '@/components/onboarding/AboutYouStep';
import { OnboardingLayout } from '@/components/onboarding/OnboardingLayout';
import { YourFitStep1 } from '@/components/onboarding/YourFitStep1';
import { YourFitStep2 } from '@/components/onboarding/YourFitStep2';
import { YourFitStep3 } from '@/components/onboarding/YourFitStep3';
import { YourLifestyleStep1 } from '@/components/onboarding/YourLifestyleStep1';
import { YourLifestyleStep2 } from '@/components/onboarding/YourLifestyleStep2';
import { YourLifestyleStep3 } from '@/components/onboarding/YourLifestyleStep3';
import { YourLifestyleStep4 } from '@/components/onboarding/YourLifestyleStep4';
import { YourStyleStep1 } from '@/components/onboarding/YourStyleStep1';
import { YourStyleStep2 } from '@/components/onboarding/YourStyleStep2';
import { YourStyleStep3 } from '@/components/onboarding/YourStyleStep3';
import { MeetFitDnaStep } from '@/components/onboarding/MeetFitDnaStep';
import { useBloopleApi } from '@/state/BloopleApiContext';

const isUncertainAboutSize = (status?: string) => status === "I'm not sure" || status === "I've never been properly fitted";

export default function OnboardingScreen() {
  const router = useRouter();
  const { profile, saveFitDna } = useBloopleApi();
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 5;

  const [onboardingData, setOnboardingData] = useState<Record<string, any>>(() => (profile ? toFitDnaDraft(profile) : {}));
  const [isSaving, setIsSaving] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const isSkippingSize =
    onboardingData.skippedSize || isUncertainAboutSize(onboardingData.fitStatus);

  const handleNextStep = async (stepData: any) => {
    const nextData = { ...onboardingData, ...stepData };
    setOnboardingData(nextData);
    setSubmitError(null);

    const shouldSkipSize =
      stepData?.skippedSize || isUncertainAboutSize(stepData?.fitStatus);

    if (currentStep === 2 && shouldSkipSize) {
      setCurrentStep(4);
    } else if (currentStep < 12) {
      setCurrentStep(prev => prev + 1);
    } else {
      setIsSaving(true);
      try {
        await saveFitDna(nextData as FitDnaDraft).catch(() => {});
        router.replace('/(tabs)');
      } catch (error) {
        router.replace('/(tabs)');
      } finally {
        setIsSaving(false);
      }
    }
  };

  const handleBack = () => {
    if (currentStep === 4 && isSkippingSize) {
      setCurrentStep(2);
    } else if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    } else {
      router.back();
    }
  };

  let StepComponent;
  let stepTitle = '';
  let progressStep = 1;
  let subStep = 1;
  let totalSubSteps = 1;

  switch (currentStep) {
    case 1:
      StepComponent = <AboutYouStep onContinue={handleNextStep} />;
      stepTitle = 'About you';
      progressStep = 1;
      subStep = 1;
      totalSubSteps = 1;
      break;
    case 2:
      StepComponent = (
        <YourFitStep1
          onContinue={handleNextStep}
          initialSelection={onboardingData.fitStatus}
        />
      );
      stepTitle = 'Your fit';
      progressStep = 2;
      subStep = 1;
      totalSubSteps = isSkippingSize ? 2 : 3;
      break;
    case 3:
      StepComponent = <YourFitStep2 onContinue={handleNextStep} />;
      stepTitle = 'Your fit';
      progressStep = 2;
      subStep = 2;
      totalSubSteps = 3;
      break;
    case 4:
      StepComponent = <YourFitStep3 onContinue={handleNextStep} />;
      stepTitle = 'Your fit';
      progressStep = 2;
      subStep = isSkippingSize ? 2 : 3;
      totalSubSteps = isSkippingSize ? 2 : 3;
      break;
    case 5:
      StepComponent = (
        <YourLifestyleStep1
          onContinue={handleNextStep}
          initialSelections={onboardingData.biggestStruggles}
        />
      );
      stepTitle = 'Your lifestyle';
      progressStep = 3;
      subStep = 1;
      totalSubSteps = 4;
      break;
    case 6:
      StepComponent = (
        <YourLifestyleStep2
          onContinue={handleNextStep}
          initialSelections={onboardingData.shoppingCategories}
        />
      );
      stepTitle = 'Your lifestyle';
      progressStep = 3;
      subStep = 2;
      totalSubSteps = 4;
      break;
    case 7:
      StepComponent = (
        <YourLifestyleStep3
          onContinue={handleNextStep}
          initialSelections={onboardingData.clothesWorkFor}
        />
      );
      stepTitle = 'Your lifestyle';
      progressStep = 3;
      subStep = 3;
      totalSubSteps = 4;
      break;
    case 8:
      StepComponent = (
        <YourLifestyleStep4
          onContinue={handleNextStep}
          initialSelections={onboardingData.mattersMost}
        />
      );
      stepTitle = 'Your lifestyle';
      progressStep = 3;
      subStep = 4;
      totalSubSteps = 4;
      break;
    case 9:
      StepComponent = (
        <YourStyleStep1
          onContinue={handleNextStep}
          initialSelections={onboardingData.preferredStyles}
        />
      );
      stepTitle = 'Your style';
      progressStep = 4;
      subStep = 1;
      totalSubSteps = 3;
      break;
    case 10:
      StepComponent = (
        <YourStyleStep2
          onContinue={handleNextStep}
          initialSelections={onboardingData.braStyles}
        />
      );
      stepTitle = 'Your style';
      progressStep = 4;
      subStep = 2;
      totalSubSteps = 3;
      break;
    case 11:
      StepComponent = (
        <YourStyleStep3
          onContinue={handleNextStep}
          initialSelection={onboardingData.pricePreference}
        />
      );
      stepTitle = 'Your style';
      progressStep = 4;
      subStep = 3;
      totalSubSteps = 3;
      break;
    default:
      StepComponent = <AboutYouStep onContinue={handleNextStep} />;
      stepTitle = 'About you';
      progressStep = 1;
      subStep = 1;
      totalSubSteps = 1;
  }

  if (currentStep === 12) {
    return (
      <MeetFitDnaStep
        onboardingData={onboardingData}
        onContinue={handleNextStep}
        onBack={handleBack}
      />
    );
  }

  return (
    <OnboardingLayout 
      currentStep={currentStep} 
      totalSteps={totalSteps} 
      stepTitle={stepTitle}
      progressStep={progressStep}
      subStep={subStep}
      totalSubSteps={totalSubSteps}
      onBack={handleBack}
    >
      {StepComponent}
    </OnboardingLayout>
  );
}
