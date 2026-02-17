declare namespace Express {
  interface Request {
    auth?: {
      accountId: string;
      email: string;
      isOwner: boolean;
    };
    companyId: string;
  }
}
