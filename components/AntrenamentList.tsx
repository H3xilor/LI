import React from 'react';
import GenericList, { ListConfig } from './GenericList';
import { Antrenament, getAntrenamente, stergeAntrenament } from '../services/DatabaseService';

interface AntrenamentListProps {
  onRefresh?: number;
}

const antrenamenteConfig: ListConfig = {
  title: 'Lista de Antrenamente',
  icon: '🏇',
  getItemTitle: (item: any) => item.cal_nume,
  getItemDetails: (item: any) => [
    `Tip: ${item.tip}`,
    `Data: ${new Date(item.data).toLocaleDateString()}`,
    ...(item.durata ? [`Durată: ${item.durata} minute`] : [])
  ],
  getEditPath: (id: number) => `/antrenamente/edit/${id}`,
  getViewPath: (id: number) => `/antrenamente/${id}`,
  deleteConfirmMessage: 'Ești sigur că vrei să ștergi acest antrenament?'
};

export default function AntrenamentList({ onRefresh }: AntrenamentListProps) {
  return (
    <GenericList
      config={antrenamenteConfig}
      fetchData={async () => await getAntrenamente() as any[]}
      deleteItem={async (id: number) => {
    await stergeAntrenament(id);
  }}
      onRefresh={onRefresh}
    />
  );
}
