import React from "react";
import { SiteProps } from "./kit";
import { Sereno } from "./Sereno";
import { Huellas } from "./Huellas";
import { Raiz } from "./Raiz";
import { Olmo } from "./Olmo";
import { Navaja } from "./Navaja";
import { Torque } from "./Torque";
import { Ascua } from "./Ascua";
import { Forja } from "./Forja";
import { Movere } from "./Movere";
import { Amapola } from "./Amapola";
import { Albar } from "./Albar";
import { Abril } from "./Abril";
import { Obsidiana } from "./Obsidiana";
import { Compas } from "./Compas";
import { Obra } from "./Obra";
import { Ambar } from "./Ambar";

export type SiteDef = { C: React.FC<SiteProps>; url: string; dark?: boolean; bg: string; statusDark: boolean };

export const SITES: Record<string, SiteDef> = {
  sereno: { C: Sereno, url: "clinicasereno.es", bg: "#F7F4EE", statusDark: true },
  huellas: { C: Huellas, url: "huellasvet.es", bg: "#FFF6EA", statusDark: true },
  raiz: { C: Raiz, url: "raizpilates.com", bg: "#F6F1EA", statusDark: false },
  olmo: { C: Olmo, url: "casaolmo.es", bg: "#F2EDE3", statusDark: false },
  navaja: { C: Navaja, url: "navajabarber.es", bg: "#0D0C0B", dark: true, statusDark: false },
  torque: { C: Torque, url: "torquegarage.es", bg: "#0A0C0F", dark: true, statusDark: false },
  ascua: { C: Ascua, url: "asadorascua.com", bg: "#0F0B09", dark: true, statusDark: false },
  forja: { C: Forja, url: "forjaboxing.es", bg: "#080808", dark: true, statusDark: false },
  movere: { C: Movere, url: "movere.es", bg: "#F3F7F6", statusDark: true },
  amapola: { C: Amapola, url: "floristeriaamapola.es", bg: "#FBF6F1", statusDark: true },
  albar: { C: Albar, url: "estudioalbar.com", bg: "#F6F4EF", statusDark: true },
  abril: { C: Abril, url: "espacioabril.es", bg: "#FAF3EC", statusDark: true },
  obsidiana: { C: Obsidiana, url: "obsidianatattoo.com", bg: "#0A0A0A", dark: true, statusDark: false },
  compas: { C: Compas, url: "compasdance.es", bg: "#0B0714", dark: true, statusDark: false },
  obra: { C: Obra, url: "obraprima.es", bg: "#111111", dark: true, statusDark: false },
  ambar: { C: Ambar, url: "ambarcocteleria.com", bg: "#0D110F", dark: true, statusDark: false },
};
