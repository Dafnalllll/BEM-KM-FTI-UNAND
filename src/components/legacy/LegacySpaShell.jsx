"use client";

import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import AOS from "aos";
import "aos/dist/aos.css";
import "@/styles/legacy.css";

import Bemfti from "../../bemfti";
import Kabinet from "../../kabinet";
import NotFound from "../../notfound";
import Loading from "../loading fti";

import Sinergi from "../../legacy-pages/sinergi/sinergi";
import TentangSinergi from "../../legacy-pages/sinergi/tentangsinergi";
import IntiSinergi from "../../legacy-pages/sinergi/dinas/inti";
import RistekSinergi from "../../legacy-pages/sinergi/dinas/ristek";
import AdkesmaSinergi from "../../legacy-pages/sinergi/dinas/adkesma";
import SosmaslingSinergi from "../../legacy-pages/sinergi/dinas/sosmasling";
import EksternalSinergi from "../../legacy-pages/sinergi/dinas/eksternal";
import InternalSinergi from "../../legacy-pages/sinergi/dinas/internal";
import BistechSinergi from "../../legacy-pages/sinergi/dinas/bistech";
import MedinkrafSinergi from "../../legacy-pages/sinergi/dinas/medinkraf";
import PsdmSinergi from "../../legacy-pages/sinergi/dinas/psdm";
import KastratSinergi from "../../legacy-pages/sinergi/dinas/kastrat";
import AuditInternalSinergi from "../../legacy-pages/sinergi/dinas/auditinternal";
import KestariSinergi from "../../legacy-pages/sinergi/dinas/kestari";

import Nexus from "../../legacy-pages/nexus/nexus";
import Inti from "../../legacy-pages/nexus/dinas/inti";
import Ristek from "../../legacy-pages/nexus/dinas/ristek";
import Audkes from "../../legacy-pages/nexus/dinas/audkes";
import Sosmasling from "../../legacy-pages/nexus/dinas/sosmasling";
import Kastrat from "../../legacy-pages/nexus/dinas/kastrat";
import Adkesma from "../../legacy-pages/nexus/dinas/adkesma";
import Psdm from "../../legacy-pages/nexus/dinas/psdm";
import Internal from "../../legacy-pages/nexus/dinas/internal";
import Bistech from "../../legacy-pages/nexus/dinas/bistech";
import Medinkraf from "../../legacy-pages/nexus/dinas/medinkraf";
import Eksternal from "../../legacy-pages/nexus/dinas/eksternal";

function RedirectToNext({ to }) {
  useEffect(() => {
    window.location.assign(to);
  }, [to]);
  return <Loading />;
}

export default function LegacySpaShell() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    AOS.init({
      duration: 1000,
      once: false,
    });
    const timer = setTimeout(() => setIsLoading(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) return <Loading />;

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Bemfti />} />
        <Route path="/kabinet" element={<Kabinet />} />
        <Route path="/sinergi" element={<Sinergi />} />
        <Route path="/nexus" element={<Nexus />} />
        <Route path="/vismayakriya" element={<RedirectToNext to="/vismayakriya" />} />
        <Route path="/vismakriya" element={<RedirectToNext to="/vismayakriya" />} />

        {/* Kabinet Nexus */}
        <Route path="/dinasnexus/inti" element={<Inti />} />
        <Route path="/dinasnexus/ristek" element={<Ristek />} />
        <Route path="/dinasnexus/audkes" element={<Audkes />} />
        <Route path="/dinasnexus/sosmasling" element={<Sosmasling />} />
        <Route path="/dinasnexus/kastrat" element={<Kastrat />} />
        <Route path="/dinasnexus/adkesma" element={<Adkesma />} />
        <Route path="/dinasnexus/psdm" element={<Psdm />} />
        <Route path="/dinasnexus/internal" element={<Internal />} />
        <Route path="/dinasnexus/bistech" element={<Bistech />} />
        <Route path="/dinasnexus/medinkraf" element={<Medinkraf />} />
        <Route path="/dinasnexus/eksternal" element={<Eksternal />} />

        {/* Kabinet Sinergi */}
        <Route path="/tentangsinergi" element={<TentangSinergi />} />
        <Route path="/dinassinergi/inti" element={<IntiSinergi />} />
        <Route path="/dinassinergi/ristek" element={<RistekSinergi />} />
        <Route path="/dinassinergi/adkesma" element={<AdkesmaSinergi />} />
        <Route path="/dinassinergi/sosmasling" element={<SosmaslingSinergi />} />
        <Route path="/dinassinergi/eksternal" element={<EksternalSinergi />} />
        <Route path="/dinassinergi/internal" element={<InternalSinergi />} />
        <Route path="/dinassinergi/bistech" element={<BistechSinergi />} />
        <Route path="/dinassinergi/medinkraf" element={<MedinkrafSinergi />} />
        <Route path="/dinassinergi/psdm" element={<PsdmSinergi />} />
        <Route path="/dinassinergi/kastrat" element={<KastratSinergi />} />
        <Route path="/dinassinergi/auditinternal" element={<AuditInternalSinergi />} />
        <Route path="/dinassinergi/kestari" element={<KestariSinergi />} />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}
