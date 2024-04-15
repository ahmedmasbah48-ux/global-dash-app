import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiUrl } from '../../helpers/Helpers'
import { EmailProps } from '../../helpers/Props'
import { deleteNotify, frCustomeErrorNotify, TruncateText, formatDate } from '@mbs-dev/react-helpers'
import useApiRequest from '@mbs-dev/api-request'
import EmailDetailsModal from './EmailDetailsModal'

const EmailsList: React.FC = () => {

  const { apiRequest } = useApiRequest()
  const [emails, setEmails] = useState<EmailProps[]>([])
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null)
  const [showDetailsModal, setShowDetailsModal] = useState(false)

  const fetchData = async () => {
    try {
      const response = await apiRequest({
        route: `${apiUrl}/user_emails.json`,
        method: 'GET',
      })

      setEmails(response.data)
    } catch {
      frCustomeErrorNotify()
    }
  }
  useEffect(() => {
    fetchData()
  }, [])


  const DeleteEmail = async (emailId: number) => {
    try {
      const response = await apiRequest({
        route: `${apiUrl}/user_emails/${emailId}`,
        method: 'DELETE',
      })

      if (response.status === 204) {
        deleteNotify('Email')
        fetchData()
      }
    } catch {
      frCustomeErrorNotify()
    }
  }

  const showDetails = (index: number) => {
    setSelectedOrder(emails[index])
    setShowDetailsModal(true)
  }

  const hideDetailsModal = () => {
    setShowDetailsModal(false)
  }

  return (

    <div className={`card`}>
      <div className='card-header border-0 pt-5'>
        <h3 className='card-title align-items-start flex-column'>
          <span className='card-label fw-bold fs-3 mb-1'>Liste Des Emails</span>

        </h3>
      </div>
      <div className='card-body py-3'>
        <div className='table-responsive'>
          <table className='table align-middle gs-0 gy-4'>
            <thead>
              <tr className='fw-bold text-muted bg-light'>
                <th className='ps-4 min-w-125px rounded-start'>Client</th>
                <th className='ps-4 min-w-125px'>Adresse Email</th>
                <th className='min-w-200px'>Sujet</th>
                <th className='min-w-200px'>Message</th>
                <th className='min-w-150px'>Date D'envoyé</th>
                <th className='min-w-225px text-end rounded-end pe-5'>Action</th>
              </tr>
            </thead>
            <tbody>
              {emails.length > 0 ?
                emails.map((item, index) => {
                  return (
                    <tr key={item.id}>
                      <td>
                        <span className='text-dark fw-bold  d-block mb-1 fs-6'>
                          {item.name}
                        </span>
                      </td>

                      <td>
                        <span className='text-dark fw-bold  d-block mb-1 fs-6'>
                          {item.email}
                        </span>
                      </td>
                      <td>
                        <span className='text-dark fw-bold  d-block mb-1 fs-6'>
                          <TruncateText text={item.subject} maxLength={25} />
                        </span>
                      </td>
                      <td>
                        <span className='text-dark fw-bold  d-block mb-1 fs-6'>
                          <TruncateText text={item.message} maxLength={30} />
                        </span>
                      </td>

                      <td>
                        <span className='text-dark fw-bold  d-block mb-1 fs-6'>
                          {formatDate(item.createdAt)}
                        </span>
                      </td>

                      <td className='text-end'>

                        {
                          item.getResponse === null || item.getResponse === 0
                            ?
                            <Link to={`/email/email-response/${item.id}`} className='btn btn-primary btn-sm me-3 fw-bold'>
                              Repondre
                            </Link>
                            :
                            <span className='badge badge-light-success fs-6 p-4 me-3'>
                              Déjà répondu
                            </span>
                        }
                        <button onClick={() => showDetails(index)} className='btn btn-icon btn-light-info btn-sm  me-3'>
                          <i className='bi bi-eye-fill fs-4'></i>
                        </button>
                        <button onClick={() => DeleteEmail(item.id)} className='btn btn-icon btn-light-danger btn-sm'>
                          <i className='bi bi-trash-fill fs-4'></i>
                        </button>
                      </td>
                    </tr>
                  )
                })
                :
                null

              }
            </tbody>
          </table>
        </div>
      </div>

      <EmailDetailsModal email={selectedOrder} show={showDetailsModal} onHide={hideDetailsModal} />
    </div>
  )
}

export default EmailsList