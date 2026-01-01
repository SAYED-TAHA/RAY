"use client";

import React from 'react';

import CalendarView from '../../../shared/views/CalendarView';
import UniversalDataView from '../../../shared/views/UniversalDataView';

interface ClinicReceptionProps {
  theme: string;
}

const ClinicReception: React.FC<ClinicReceptionProps> = ({ theme }) => {
  return (
    <div className="space-y-6">
      <CalendarView type="clinic" theme={theme} />
      <UniversalDataView type="orders" theme={theme} />
    </div>
  );
};

export default ClinicReception;
