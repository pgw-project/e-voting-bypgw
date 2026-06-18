/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Candidate {
  id: number;
  noUrut: string;
  ketua: string;
  kelasKetua: string;
  wakil: string;
  kelasWakil: string;
  slogan: string;
  visi: string;
  misi: string[];
  avatar: string;
  avatarKetua?: string;
  avatarWakil?: string;
  votes: number;
}

export interface Token {
  id: string;
  code: string;
  used: boolean;
  votedFor: number | null;
  nama?: string;
  nisn?: string;
  kelas?: string;
}
