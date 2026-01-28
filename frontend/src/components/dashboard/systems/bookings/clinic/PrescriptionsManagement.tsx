"use client";

import React from 'react';

import UniversalDataView from '../../../shared/views/UniversalDataView';

interface PrescriptionsManagementProps {
  theme: string;
}

const PrescriptionsManagement: React.FC<PrescriptionsManagementProps> = ({ theme }) => {
  return <UniversalDataView type="orders" theme={theme} />;
};

export default PrescriptionsManagement;
