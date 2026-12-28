"use client";
import { useEffect, useState } from "react";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { FileText, Folder, MessageCircle } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useDocuments } from "@/contexts/DocumentsContext";
import { useWorkspaceContext } from "@/contexts/WorkspaceContext";
import { useRecentChats } from "@/lib/services";
import { ChatMessage } from "@/modules/chats/domain";

export default function Dashboard() {
   const { allDocuments, fetchAllDocuments } = useDocuments();
   const { availableWorkspaces } = useWorkspaceContext();
   const [err, setErr] = useState(null);
   const [loading, setLoading] = useState(true);
   const { chats, error, isLoading } = useRecentChats();
   const generalTranslations = useTranslations("general");
   const homeTranslations = useTranslations("homePage");

   useEffect(() => {
      const loadAllDocuments = async () => {
         try {
            fetchAllDocuments();
         } catch (err) {
            setErr(err.message);
         } finally {
            setLoading(false);
         }
      };
      loadAllDocuments();
   }, []);

   const lastChatMessage: ChatMessage | undefined = Array.isArray(chats)
      ? [...chats].sort(
           (
              a: { meta: { timestamp: string } },
              b: { meta: { timestamp: string } }
           ) =>
              new Date(b.meta?.timestamp).getTime() -
              new Date(a.meta?.timestamp).getTime()
        )[0]
      : undefined;

   const lastEditedDocument = Array.isArray(allDocuments)
      ? [...allDocuments].sort(
           (a, b) =>
              new Date(b.meta?.timestamp).getTime() -
              new Date(a.meta?.timestamp).getTime()
        )[0]
      : undefined;

   const lastChatMessageDocName = Array.isArray(allDocuments)
      ? allDocuments.find((doc) => doc.docId === lastChatMessage?.meta?.docId)
           ?.meta?.filename
      : undefined;

   const recentlyAddedWorkspace = Array.isArray(availableWorkspaces)
      ? [...availableWorkspaces].sort(
           (a, b) =>
              new Date(b.meta?.created_at).getTime() -
              new Date(a.meta?.created_at).getTime()
        )[0]
      : undefined;

   const cardBaseStyles = `group relative overflow-hidden bg-white dark:bg-gray-800 hover:scale-[1.02] hover:-translate-y-1 hover:ring-2 hover:ring-blue-400 dark:hover:ring-blue-600
      transition-all duration-300 ease-out cursor-pointer before:absolute before:inset-0 before:bg-gradient-to-br before:from-blue-100 before:to-transparent dark:before:from-blue-900/20
      before:opacity-0 hover:before:opacity-100 before:transition-opacity before:duration-300`;

   const cardLinkStyles =
      "block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-900";

   const iconWrapStyles =
      "transition-transform duration-300 group-hover:scale-110 group-hover:text-blue-600";

   return (
      <div className="space-y-10" data-test-id="dashboard-page">
         <div className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200">
               {homeTranslations("documentActions")}
            </h2>
            {!lastChatMessage && !lastEditedDocument ? (
               <div className="flex items-center justify-center p-6 h-40 border border-dashed rounded-md text-lg text-muted-foreground bg-gray-50 dark:bg-gray-900">
                  {homeTranslations("noDocumentActions")}
               </div>
            ) : (
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {lastEditedDocument && (
                     <Link
                        href={`/workspace/${lastEditedDocument.meta.workspaceOrigin}/document/${lastEditedDocument.docId}`}
                        className={cardLinkStyles}
                     >
                     <Card className={cardBaseStyles}>
                        <CardHeader className="flex flex-row items-center gap-2 relative z-10">
                           <FileText
                              className={`text-blue-500 ${iconWrapStyles}`}
                           />
                           <CardTitle>
                              {homeTranslations("lastEditedDocument")}
                           </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-2 space-y-2 relative z-10">
                           {loading ? (
                              <p className="text-muted-foreground">
                                 {generalTranslations("loading")}
                              </p>
                           ) : err ? (
                              <p className="text-red-500">{err}</p>
                           ) : (
                              <>
                                 <div className="flex items-baseline gap-2">
                                    <span className="text-sm text-muted-foreground">
                                       {homeTranslations("document")}:
                                    </span>
                                    <span className="text-base font-semibold truncate">
                                       {lastEditedDocument.meta.filename ||
                                          homeTranslations("unknownDocument")}
                                    </span>
                                 </div>
                                 <div className="flex items-baseline gap-2">
                                    <span className="text-sm text-muted-foreground">
                                       {homeTranslations("editedBy")}:
                                    </span>
                                    <span className="text-base font-semibold truncate">
                                       {lastEditedDocument.meta.creatorName ||
                                          homeTranslations("unknownCreator")}
                                    </span>
                                 </div>
                                 <div className="flex items-baseline gap-2">
                                    <span className="text-sm text-muted-foreground">
                                       {homeTranslations("editedOn")}:
                                    </span>
                                    <span className="text-base font-semibold truncate">
                                       {new Date(
                                          Number(
                                             lastEditedDocument.meta.timestamp
                                          )
                                       ).toLocaleString("en-GB", {
                                          day: "2-digit",
                                          month: "2-digit",
                                          year: "numeric",
                                          hour: "2-digit",
                                          minute: "2-digit",
                                          second: "2-digit",
                                          hour12: false
                                       })}
                                    </span>
                                 </div>
                              </>
                           )}
                        </CardContent>
                     </Card>
                     </Link>
                  )}
                  {lastChatMessage && (
                     <Link
                        href={`/workspace/${lastChatMessage.meta.workspaceOrigin}/document/${lastChatMessage.meta.docId}`}
                        className={cardLinkStyles}
                     >
                     <Card className={cardBaseStyles}>
                        <CardHeader className="flex flex-row items-center gap-2 relative z-10">
                           <MessageCircle
                              className={`text-blue-500 ${iconWrapStyles}`}
                           />
                           <CardTitle>
                              {homeTranslations("lastChatMessage")}
                           </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-2 space-y-2 relative z-10">
                           {isLoading ? (
                              <p className="text-muted-foreground">
                                 {generalTranslations("loading")}
                              </p>
                           ) : error ? (
                              <p className="text-red-500">{error}</p>
                           ) : (
                              <>
                                 <div className="flex items-baseline gap-2">
                                    <span className="text-sm text-muted-foreground">
                                       {homeTranslations("document")}:
                                    </span>
                                    <span className="text-base font-semibold truncate">
                                       {lastChatMessageDocName ||
                                          homeTranslations("unknownDocument")}
                                    </span>
                                 </div>
                                 <div className="flex items-baseline gap-2">
                                    <span className="text-sm text-muted-foreground">
                                       {homeTranslations("addedBy")}:
                                    </span>
                                    <span className="text-base font-semibold truncate">
                                       {lastChatMessage.meta.creatorName ||
                                          homeTranslations("unknownCreator")}
                                    </span>
                                 </div>
                                 <div className="flex items-baseline gap-2">
                                    <span className="text-sm text-muted-foreground">
                                       {homeTranslations("sentOn")}:
                                    </span>
                                    <span className="text-base font-semibold truncate">
                                       {new Date(
                                          Number(lastChatMessage.meta.timestamp)
                                       ).toLocaleString("en-GB", {
                                          day: "2-digit",
                                          month: "2-digit",
                                          year: "numeric",
                                          hour: "2-digit",
                                          minute: "2-digit",
                                          second: "2-digit",
                                          hour12: false
                                       })}
                                    </span>
                                 </div>
                              </>
                           )}
                        </CardContent>
                     </Card>
                     </Link>
                  )}
               </div>
            )}
         </div>
         <div className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200">
               {homeTranslations("workspaceActions")}
            </h2>
            {!recentlyAddedWorkspace ? (
               <div className="flex items-center justify-center p-6 h-40 border border-dashed rounded-md text-lg text-muted-foreground bg-gray-50 dark:bg-gray-900">
                  {homeTranslations("noWorkspaceActions")}
               </div>
            ) : (
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {recentlyAddedWorkspace && (
                     <Link
                        href={`/workspace/${recentlyAddedWorkspace.meta.workspace_uuid}`}
                        className={cardLinkStyles}
                     >
                     <Card className={cardBaseStyles}>
                        <CardHeader className="flex flex-row items-center gap-2 relative z-10">
                           <Folder
                              className={`text-blue-500 ${iconWrapStyles}`}
                           />
                           <CardTitle>
                              {homeTranslations("recentlyAddedWorkspace")}
                           </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-2 space-y-2 relative z-10">
                           <>
                              <div className="flex items-baseline gap-2">
                                 <span className="text-sm text-muted-foreground">
                                    {generalTranslations("workspace")}:
                                 </span>
                                 <span className="text-base font-semibold truncate">
                                    {recentlyAddedWorkspace.meta.name ||
                                       homeTranslations("unknownDocument")}
                                 </span>
                              </div>
                              <div className="flex items-baseline gap-2">
                                 <span className="text-sm text-muted-foreground">
                                    {homeTranslations("addedBy")}:
                                 </span>
                                 <span className="text-base font-semibold truncate">
                                    {recentlyAddedWorkspace.meta.creatorName ||
                                       homeTranslations("unknownCreator")}
                                 </span>
                              </div>
                              <div className="flex items-baseline gap-2">
                                 <span className="text-sm text-muted-foreground">
                                    {homeTranslations("addedOn")}:
                                 </span>
                                 <span className="text-base font-semibold truncate">
                                    {new Date(
                                       recentlyAddedWorkspace.meta.created_at
                                    ).toLocaleString()}
                                 </span>
                              </div>
                           </>
                        </CardContent>
                     </Card>
                     </Link>
                  )}
               </div>
            )}
         </div>
      </div>
   );
}
