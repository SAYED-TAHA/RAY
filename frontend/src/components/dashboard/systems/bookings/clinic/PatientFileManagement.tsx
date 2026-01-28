"use client";

import React from 'react';

import UniversalDataView from '../../../shared/views/UniversalDataView';

interface PatientFileManagementProps {
  theme: string;
}

const PatientFileManagement: React.FC<PatientFileManagementProps> = ({ theme }) => {
  return <UniversalDataView type="customers" theme={theme} />;
};

export default PatientFileManagement;
