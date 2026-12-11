'use client';
import { useEffect, useState } from 'react';

import DeclineButton from '../components/recruit/Decline-button';
import RecruitButton from '../components/recruit/RecruitButton';
import RecruitCard from '../components/recruit/RecruitCard';
import '../styles/recruit.css';

export default function Reclutar() {
  const [charData, setCharData] = useState(null)

  useEffect(() => {
    async function cargarPersonaje() {
      const total = await getCharTotal()
      //todo: random sin repetidos
      let charFound = false
      let data
      while (!charFound) {
        let randomID = Math.floor(Math.random() * total) + 1
        data = await getCharData(randomID)
        if (!data.datos) {
          charFound = false
        } else {
          charFound = true
        }
      }
      setCharData(data)
    }
    cargarPersonaje()
  }, []);
  if (!charData) {
    return <div className="recruit-container">Cargando personaje...</div>;
  }

  let name = charData.nombre
  let aka = charData.datos.biography.fullName
  let alignment = charData.datos.biography.alignment
  let height = charData.datos.appearance.height[1]
  let weight = charData.datos.appearance.weight[1]
  let imgSrc = charData.datos.images.lg
  let stats = charData.datos.powerstats
  return (
    <div className="recruit-container">
      <DeclineButton />
      <RecruitCard
        name={name}
        aka={aka}
        alignment={alignment}
        height={height}
        weight={weight}
        imgSrc={imgSrc}
        stats={stats}
      />
      <RecruitButton />
    </div>
  );
}

async function getCharData(id) {
  try {
    let response = await fetch(`/api/personajes/${id}`)
    let data = await response.json()
    return data
  } catch (error) {
    console.log(error)
  }
}

async function getCharTotal() {
  try {
    let response = await fetch(`/api/recuento-personajes`)
    let count = await response.json()
    return count
  } catch (error) {
    console.log(error)
  }
}
