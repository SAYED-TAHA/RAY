"use client";

import React from 'react';

import UniversalDataView from '../../../shared/views/UniversalDataView';

interface LabManagementProps {
  theme: string;
}

const LabManagement: React.FC<LabManagementProps> = ({ theme }) => {
  return <UniversalDataView type="orders" theme={theme} />;
};

export default LabManagement;
