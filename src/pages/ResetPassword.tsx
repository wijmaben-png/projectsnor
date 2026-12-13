import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

const hasRecoverySignal = () => {
  const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  const query = new URLSearchParams(window.location.search);
  return (
    hash.get("type") === "recovery" ||
    query.get("type") === "recovery" ||
    hash.has("code") ||
    query.has("code") ||
    hash.has("access_token") ||
    query.has("access_token")
  );
};

const ResetPassword = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) setReady(true);
    });

    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        setReady(true);
      } else if (!hasRecoverySignal()) {
        navigate("/admin/login", { replace: true });
      }
    });

    return () => sub.subscription.unsubscribe();
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password.length < 6) {
      toast({
        title: "Wachtwoord te kort",
        description: "Kies een wachtwoord van minimaal 6 tekens.",
        variant: "destructive",
      });
      return;
    }

    if (password !== confirm) {
      toast({
        title: "Wachtwoorden komen niet overeen",
        description: "Type het nieuwe wachtwoord nog een keer.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);

    if (error) {
      toast({ title: "Wachtwoord wijzigen mislukt", description: error.message, variant: "destructive" });
      return;
    }

    toast({
      title: "Wachtwoord gewijzigd",
      description: "Je bent nu ingelogd in het adminpaneel.",
    });
    navigate("/admin", { replace: true });
  };

  return (
    <main className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center px-6 py-10">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-black uppercase tracking-[0.2em] text-center mb-10">
          Nieuw wachtwoord
        </h1>

        {ready ? (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="new-password" className="text-sm uppercase tracking-wide">
                Nieuw wachtwoord
              </Label>
              <Input
                id="new-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-background border-foreground text-foreground"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password" className="text-sm uppercase tracking-wide">
                Herhaal wachtwoord
              </Label>
              <Input
                id="confirm-password"
                type="password"
                required
                minLength={6}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="bg-background border-foreground text-foreground"
              />
            </div>
            <Button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-primary text-primary-foreground hover:bg-primary/90 font-bold uppercase tracking-wider"
            >
              {loading ? "Bezig..." : "Wachtwoord opslaan"}
            </Button>
          </form>
        ) : (
          <p className="text-center text-sm uppercase tracking-wide text-foreground/60">
            Bezig met controleren...
          </p>
        )}

        <Button
          type="button"
          variant="link"
          onClick={() => navigate("/admin/login", { replace: true })}
          className="mt-6 w-full text-sm uppercase tracking-wide text-foreground/70 hover:text-foreground"
        >
          Terug naar inloggen
        </Button>
      </div>
    </main>
  );
};

export default ResetPassword;
