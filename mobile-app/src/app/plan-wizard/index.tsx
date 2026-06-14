import { router } from 'expo-router';
import { Text } from 'react-native';

import { Button } from '@/components/button';
import { ScreenContainer } from '@/components/screen-container';
import { TextField } from '@/components/text-field';
import { WizardHeader } from '@/components/wizard-header';
import { Colors, FontSize, Spacing } from '@/constants/theme';
import { usePlanWizardStore } from '@/store/usePlanWizardStore';

export default function PlanWizardDestinationScreen() {
  const destinationQuery = usePlanWizardStore((state) => state.destinationQuery);
  const setDestinationQuery = usePlanWizardStore((state) => state.setDestinationQuery);
  const resolveDestination = usePlanWizardStore((state) => state.resolveDestination);
  const isResolvingDestination = usePlanWizardStore((state) => state.isResolvingDestination);
  const error = usePlanWizardStore((state) => state.error);
  const reset = usePlanWizardStore((state) => state.reset);

  const handleClose = () => {
    reset();
    router.back();
  };

  const handleContinue = async () => {
    const success = await resolveDestination();
    if (success) {
      router.push('/plan-wizard/preferences');
    }
  };

  return (
    <ScreenContainer>
      <WizardHeader step={1} totalSteps={3} title="Nereye gitmek istersin?" onClose={handleClose} />

      <Text style={{ fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: Spacing.sm }}>
        Şehir, ülke veya bölge adını yazabilirsin. Örneğin &quot;Roma, İtalya&quot;.
      </Text>

      <TextField
        label="Gidilecek yer"
        value={destinationQuery}
        onChangeText={setDestinationQuery}
        placeholder="Roma, İtalya"
        autoFocus
        error={error}
      />

      <Button label="Devam Et" onPress={handleContinue} loading={isResolvingDestination} />
    </ScreenContainer>
  );
}
