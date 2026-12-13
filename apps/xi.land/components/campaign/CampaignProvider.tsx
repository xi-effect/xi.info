'use client';

import { createContext, useContext, useEffect, useState } from 'react';

import { getCampaignSnapshot, type CampaignSnapshotT } from 'lib/pricing/model';

import { syncCampaignDocument } from './syncCampaignDocument';

const CampaignContext = createContext<CampaignSnapshotT | null>(null);

const isSameSnapshot = (current: CampaignSnapshotT, next: CampaignSnapshotT) =>
  current.active === next.active &&
  current.snow === next.snow &&
  current.decorations === next.decorations &&
  current.maxSavingsPercent === next.maxSavingsPercent &&
  current.scheduleLabel === next.scheduleLabel &&
  current.bannerTitle === next.bannerTitle &&
  current.stripText === next.stripText;

export const CampaignProvider = ({
  initial,
  children,
}: {
  initial: CampaignSnapshotT;
  children: React.ReactNode;
}) => {
  const [snapshot, setSnapshot] = useState(initial);

  useEffect(() => {
    const next = getCampaignSnapshot(new Date());
    setSnapshot((current) => (isSameSnapshot(current, next) ? current : next));
    syncCampaignDocument(next);
  }, []);

  return <CampaignContext.Provider value={snapshot}>{children}</CampaignContext.Provider>;
};

export const useCampaign = () => {
  const snapshot = useContext(CampaignContext);

  if (!snapshot) {
    throw new Error('useCampaign нужно вызывать внутри CampaignProvider');
  }

  return snapshot;
};
