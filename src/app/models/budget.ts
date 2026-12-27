export interface Budget {
  id?: string; //optional
  category: string;
  limit: number;
  month: string;
}
//el budget le kol category feh limit mo3ayan le kol shahr, w el id deh optional 3ashan lama n3ml create le budget gdyd msh haykon 3ndo id l2n el id hayet3ml automatically mn firebase