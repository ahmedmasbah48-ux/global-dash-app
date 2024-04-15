import { useEffect, useState } from 'react'
import { KTSVG } from '../../../_metronic/helpers'
import { Link } from 'react-router-dom'
import { SpecialOffersProps } from '../../helpers/Props'
import { deleteNotify, frCustomeErrorNotify } from '@mbs-dev/react-helpers'
import { apiUrl, specialOffersImgUrl } from '../../helpers/Helpers'
import useApiRequest from '@mbs-dev/api-request'

const SpecialOffersList: React.FC = () => {
  const [specialOffer, setSpecialOffer] = useState<SpecialOffersProps[]>([])
  const { apiRequest } = useApiRequest()

  const fetchData = async () => {
    try {
      const response = await apiRequest({
        route: `${apiUrl}/special_offers.json`,
        method: 'GET',
      })

      setSpecialOffer(response.data)
    } catch {
      frCustomeErrorNotify()
    }
  }
  useEffect(() => {
    fetchData()
  }, [])

  const DeleteOffer = async (specialOfferId: number) => {
    try {
      const response = await apiRequest({
        route: `${apiUrl}/special_offers/${specialOfferId}`,
        method: 'DELETE',
      })

      if (response.status === 204) {
        deleteNotify('Offres spéciales')
        fetchData()
      }
    } catch {
      frCustomeErrorNotify()
    }
  }

  return (

    <>
      <div className={`card`}>
        <div className='card-header border-0 pt-5'>
          <h3 className='card-title align-items-start flex-column'>
            <span className='card-label fw-bold fs-3 mb-1'>Liste Des Offres spéciales</span>
          </h3>
          <div className='card-toolbar'>
            <Link to='/special-offer/add-special-offer' className='btn btn-sm btn-light-primary'>
              <KTSVG path='/media/icons/duotune/arrows/arr075.svg' className='svg-icon-2' />
              Nouveau Special Offers
            </Link>
          </div>
        </div>
        <div className='card-body py-3'>
          <div className='table-responsive'>
            <table className='table align-middle gs-0 gy-4'>
              <thead>
                <tr className='fw-bold text-muted bg-light'>
                  <th className='ps-4 min-w-125px rounded-start'>Image</th>
                  <th className='ps-4 min-w-125px'>Title</th>
                  <th className='min-w-200px'>Produit</th>
                  <th className='min-w-100px text-end rounded-end pe-5'>Action</th>
                </tr>
              </thead>
              <tbody>
                {specialOffer.map((item) => {
                  return (
                    <tr key={item.id}>
                      <td>
                        <div className='d-flex align-items-center'>
                          <div className='symbol symbol-70px'>
                            <img
                              src={`${specialOffersImgUrl}/${item.image}`}
                              className='w-100'
                              alt=''
                            />
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className='text-dark  text-primary d-block mb-1 fs-6'>
                          {item.title}
                        </span>
                      </td>
                      <td>
                        <span className='text-dark  text-primary d-block mb-1 fs-6'>
                          {item.product.title}
                        </span>
                      </td>
                      <td className='text-end'>
                        <Link to={`/special-offer/update-special-offer/${item.id}`} className='btn btn-icon btn-light-primary btn-sm me-3'>
                          <i className='bi bi-pen-fill fs-4'></i>
                        </Link>
                        <button onClick={() => DeleteOffer(item.id)} className='btn btn-icon btn-light-danger btn-sm'>
                          <i className='bi bi-trash-fill fs-4'></i>
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>

  )
}

export default SpecialOffersList