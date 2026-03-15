import React from 'react';
import GenericList, { ListConfig } from './GenericList';
import { getCai, stergeCal, Cal } from '../services/DatabaseService';

interface CalListProps {
  onRefresh?: number;
}

const caiConfig: ListConfig = {
  title: 'Lista de Cai',
  icon: '🐴',
  getItemTitle: (item: any) => item.nume,
  getItemDetails: (item: any) => [
    `Rasă: ${item.rasa || 'Nespecificat'}`,
    `Vârstă: ${item.varsta || 'Nespecificat'} ani`,
    ...(item.inaltime ? [`Înălțime: ${item.inaltime} cm`] : [])
  ],
  getEditPath: (id: number) => `/cai/edit/${id}`,
  getViewPath: (id: number) => `/cai/${id}`,
  deleteConfirmMessage: 'Ești sigur că vrei să ștergi acest cal?',
  getImageUri: (item: any) => item.poza
};

export default function CalList({ onRefresh }: CalListProps) {
  return (
    <GenericList
      config={caiConfig}
      fetchData={async () => await getCai() as any[]}
      deleteItem={async (id: number) => {
    await stergeCal(id);
  }}
      onRefresh={onRefresh}
    />
  );
}
