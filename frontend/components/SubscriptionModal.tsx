import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@/utils/constants';

interface SubscriptionModalProps {
  visible: boolean;
  onClose: () => void;
  onSubscribe: () => void;
  title?: string;
  subtitle?: string;
  trialEnded?: boolean;
  remainingTime?: string;
}

export const SubscriptionModal: React.FC<SubscriptionModalProps> = ({
  visible,
  onClose,
  onSubscribe,
  title = 'Unlock Premium Features',
  subtitle = 'Subscribe to access all premium content',
  trialEnded = false,
  remainingTime,
}) => {
  const features = [
    'Unlimited video streaming',
    'HD Quality (1080p)',
    'Download for offline viewing',
    'No advertisements',
    'Access on multiple devices',
    'Early access to new content',
  ];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          {/* Modal Header */}
          <View style={styles.modalHeader}>
            <View style={styles.iconContainer}>
              <Ionicons name="diamond" size={40} color={COLORS.primary} />
            </View>
            
            {trialEnded && remainingTime && (
              <View style={styles.trialEndedBadge}>
                <Ionicons name="time-outline" size={16} color="#fff" />
                <Text style={styles.trialEndedText}>
                  Trial ended • {remainingTime} watched
                </Text>
              </View>
            )}
            
            <Text style={styles.modalTitle}>{title}</Text>
            <Text style={styles.modalSubtitle}>{subtitle}</Text>
          </View>

          {/* Features List */}
          <ScrollView style={styles.featuresScroll}>
            {features.map((feature, index) => (
              <View key={index} style={styles.featureItem}>
                <Ionicons name="checkmark-circle" size={20} color={COLORS.success} />
                <Text style={styles.featureText}>{feature}</Text>
              </View>
            ))}
          </ScrollView>

          {/* Pricing */}
          <View style={styles.pricingContainer}>
            <View style={styles.priceRow}>
              <Text style={styles.price}>$9.99</Text>
              <Text style={styles.period}>/month</Text>
            </View>
            <Text style={styles.savingsText}>Save 16% with yearly plan</Text>
          </View>

          {/* Action Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={onClose}
              activeOpacity={0.7}
            >
              <Text style={styles.closeButtonText}>Maybe Later</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.subscribeButton}
              onPress={onSubscribe}
              activeOpacity={0.7}
            >
              <Ionicons name="diamond" size={20} color="#fff" />
              <Text style={styles.subscribeButtonText}>Subscribe Now</Text>
            </TouchableOpacity>
          </View>

          {/* Terms */}
          <Text style={styles.termsText}>
            Subscription automatically renews. Cancel anytime from account settings.
          </Text>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '80%',
  },
  modalHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  iconContainer: {
    backgroundColor: '#F8F9FA',
    padding: 16,
    borderRadius: 20,
    marginBottom: 16,
  },
  trialEndedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.warning,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginBottom: 12,
  },
  trialEndedText: {
    color: '#000',
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  modalTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.dark,
    textAlign: 'center',
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 16,
    color: COLORS.gray,
    textAlign: 'center',
    lineHeight: 22,
  },
  featuresScroll: {
    maxHeight: 200,
    marginBottom: 24,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: 8,
  },
  featureText: {
    fontSize: 16,
    color: COLORS.dark,
    marginLeft: 12,
    flex: 1,
  },
  pricingContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 8,
  },
  price: {
    fontSize: 48,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  period: {
    fontSize: 16,
    color: COLORS.gray,
    marginLeft: 4,
  },
  savingsText: {
    fontSize: 14,
    color: COLORS.success,
    fontWeight: '600',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  closeButton: {
    flex: 1,
    paddingVertical: 16,
    marginRight: 8,
    borderRadius: 12,
    backgroundColor: COLORS.grayLight,
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray,
  },
  subscribeButton: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    marginLeft: 8,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
  },
  subscribeButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginLeft: 8,
  },
  termsText: {
    fontSize: 12,
    color: COLORS.gray,
    textAlign: 'center',
    lineHeight: 16,
  },
});