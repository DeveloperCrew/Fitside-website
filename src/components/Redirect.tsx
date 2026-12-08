'use client';

import { useEffect } from 'react';
import useNavigate from '../hooks/useNavigate';

/** Replaces react-router's <Navigate replace /> – goes to `to` as soon as it is shown. */
export default function Redirect({ to }: { to: string }) {
  const navigate = useNavigate();
  useEffect(() => {
    navigate(to, { replace: true });
  }, [navigate, to]);
  return null;
}
