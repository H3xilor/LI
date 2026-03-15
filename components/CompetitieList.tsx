import React from 'react';
import GenericList, { ListConfig } from './GenericList';
import { Competitie, getCompetitii, stergeCompetitie } from '../services/DatabaseService';

interface CompetitieListProps {
  onRefresh?: number;
}

const competitiiConfig: ListConfig = {
  title: 'Lista de Competiții',
  icon: '🏆',
  getItemTitle: (item: any) => item.nume,
  getItemDetails: (item: any) => [
    `Cal: ${item.cal_nume}`,
    `Data: ${new Date(item.data).toLocaleDateString()}`,
    ...(item.locatie ? [`Locație: ${item.locatie}`] : [])
  ],
  getEditPath: (id: number) => `/competitii/edit/${id}`,
  getViewPath: (id: number) => `/competitii/${id}`,
  deleteConfirmMessage: 'Ești sigur că vrei să ștergi această competiție?'
};

export default function CompetitieList({ onRefresh }: CompetitieListProps) {
  return (
    <GenericList
      config={competitiiConfig}
      fetchData={async () => await getCompetitii() as any[]}
      deleteItem={async (id: number) => {
    await stergeCompetitie(id);
  }}
      onRefresh={onRefresh}
    />
  );
}
